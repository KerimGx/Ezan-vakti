package com.gunesyazilim.cihangir;

import java.io.BufferedInputStream;
import java.io.DataInputStream;
import java.io.IOException;
import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.InterfaceAddress;
import java.net.NetworkInterface;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.LinkedBlockingQueue;

/**
 * Aynı Wi‑Fi'de oyun: her cihaz odasını UDP ile duyurur; kimliği küçük olan diğerine TCP ile bağlanır.
 * Yük şifreli gelir gider; bu sınıf içeriği bilmez. Android'e bağımlı değildir.
 */
final class Lan {
    interface Out {
        void event(String kind, String a, String b);
    }

    private static final int PORT = 47815;
    private static final int MAX = 1 << 21;
    private final Out out;
    private final int udp;
    private final Map<String, Link> links = new ConcurrentHashMap<>();
    private volatile String topic = "", id = "", info = "";
    private volatile ServerSocket server;
    private volatile DatagramSocket ear;
    private volatile boolean scan, open;
    private volatile int gen;

    Lan(Out out) {
        this(out, PORT);
    }

    Lan(Out out, int udp) {
        this.out = out;
        this.udp = udp;
    }

    /** Odayı aç: dinle, duyur, aynı odadakilere bağlan. */
    synchronized void start(String topic, String id, String code, String name) {
        stopRoom();
        if (!topic.matches("[0-9a-f]{8,64}") || !id.matches("[0-9a-f]{4,32}")) return;
        this.topic = topic;
        this.id = id;
        this.info = b64(code) + "|" + b64(name);
        open = true;
        final int g = ++gen;
        try {
            final ServerSocket s = new ServerSocket();
            s.setReuseAddress(true);
            s.bind(new InetSocketAddress(0));
            server = s;
            run("lan-kapi", () -> {
                while (g == gen) {
                    try {
                        Socket c = s.accept();
                        run("lan-gelen", () -> greet(c, g, null));
                    } catch (IOException e) {
                        if (s.isClosed()) return;
                    }
                }
            });
            run("lan-duyuru", () -> {
                while (g == gen) {
                    say("CIH1|" + this.topic + "|" + this.id + "|" + s.getLocalPort() + "|" + this.info);
                    nap(1000);
                }
            });
        } catch (IOException e) {
            open = false;
        }
        listen();
    }

    synchronized void stop() {
        stopRoom();
        if (!scan) closeEar();
    }

    /** Yalnız dinle: yakındaki odaları bildir. */
    synchronized void scan(boolean on) {
        scan = on;
        if (on) listen();
        else if (!open) closeEar();
    }

    void send(String peer, String data) {
        Link l = links.get(peer);
        if (l == null) return;
        try {
            l.put(Base64.getDecoder().decode(data));
        } catch (IllegalArgumentException ignored) {
        }
    }

    private void stopRoom() {
        gen++;
        open = false;
        topic = "";
        ServerSocket s = server;
        server = null;
        shut(s);
        for (Link l : links.values()) l.close();
        links.clear();
    }

    private void closeEar() {
        DatagramSocket e = ear;
        ear = null;
        if (e != null) e.close();
    }

    private synchronized void listen() {
        if (ear != null) return;
        try {
            final DatagramSocket e = new DatagramSocket(null);
            e.setReuseAddress(true);
            e.setBroadcast(true);
            e.bind(new InetSocketAddress(udp));
            ear = e;
            run("lan-kulak", () -> {
                byte[] b = new byte[600];
                while (ear == e) {
                    try {
                        DatagramPacket p = new DatagramPacket(b, b.length);
                        e.receive(p);
                        heard(new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8), p.getAddress());
                    } catch (IOException x) {
                        if (e.isClosed()) return;
                        nap(200);
                    }
                }
            });
        } catch (IOException e) {
            closeEar();
        }
    }

    private void heard(String m, InetAddress from) {
        String[] f = m.split("\\|");
        if (f.length != 6 || !"CIH1".equals(f[0]) || f[2].equals(id) && open || !f[2].matches("[0-9a-f]{4,32}")) return;
        if (scan && !open) out.event("room", f[2], f[4] + "|" + f[5]);
        if (!open || !f[1].equals(topic) || id.compareTo(f[2]) >= 0 || links.containsKey(f[2])) return;
        final int port, g = gen;
        try {
            port = Integer.parseInt(f[3]);
        } catch (NumberFormatException e) {
            return;
        }
        if (port < 1 || port > 65535) return;
        final String peer = f[2];
        final Link wait = new Link(null, peer);
        if (links.putIfAbsent(peer, wait) != null) return;
        run("lan-giden", () -> {
            Socket s = new Socket();
            try {
                s.connect(new InetSocketAddress(from, port), 3000);
                links.remove(peer, wait);
                greet(s, g, peer);
            } catch (IOException e) {
                shut(s);
            } finally {
                links.remove(peer, wait);
            }
        });
    }

    /** İki uç da odasını ve kimliğini söyler; sonra paketler uzunluk + içerik olarak akar. */
    private void greet(Socket s, int g, String want) {
        Link l = null;
        try {
            s.setTcpNoDelay(true);
            s.setSoTimeout(6000);
            byte[] me = ("CIH1|" + topic + "|" + id).getBytes(StandardCharsets.UTF_8);
            s.getOutputStream().write(ByteBuffer.allocate(4 + me.length).putInt(me.length).put(me).array());
            DataInputStream in = new DataInputStream(new BufferedInputStream(s.getInputStream(), 1 << 15));
            byte[] h = frame(in, 200);
            String[] f = new String(h, StandardCharsets.UTF_8).split("\\|");
            if (g != gen || f.length != 3 || !"CIH1".equals(f[0]) || !f[1].equals(topic) || f[2].equals(id) || !f[2].matches("[0-9a-f]{4,32}") || want != null && !want.equals(f[2])) return;
            s.setSoTimeout(30000);
            l = new Link(s, f[2]);
            Link old = links.put(f[2], l);
            if (old != null) old.close();
            final Link w = l;
            run("lan-yazan", w::pump);
            out.event("up", l.peer, "");
            while (g == gen) out.event("msg", l.peer, Base64.getEncoder().encodeToString(frame(in, MAX)));
        } catch (IOException ignored) {
        } finally {
            shut(s);
            if (l != null) {
                l.close();
                if (links.remove(l.peer, l)) out.event("down", l.peer, "");
            }
        }
    }

    private static byte[] frame(DataInputStream in, int max) throws IOException {
        int n = in.readInt();
        if (n < 1 || n > max) throw new IOException("boy");
        byte[] b = new byte[n];
        in.readFully(b);
        return b;
    }

    private void say(String m) {
        byte[] b = m.getBytes(StandardCharsets.UTF_8);
        for (InetAddress a : targets()) {
            try (DatagramSocket s = new DatagramSocket()) {
                s.setBroadcast(true);
                s.send(new DatagramPacket(b, b.length, a, udp));
            } catch (IOException ignored) {
            }
        }
    }

    /** Her arayüzün yayın adresi: Wi‑Fi, bağlantı noktası, kablo. */
    private static Set<InetAddress> targets() {
        Set<InetAddress> r = new LinkedHashSet<>();
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!n.isUp()) continue;
                for (InterfaceAddress a : n.getInterfaceAddresses()) if (a.getBroadcast() != null) r.add(a.getBroadcast());
            }
            r.add(InetAddress.getByAddress(new byte[]{-1, -1, -1, -1}));
        } catch (IOException ignored) {
        }
        return r;
    }

    private static String b64(String s) {
        return Base64.getEncoder().encodeToString(s.getBytes(StandardCharsets.UTF_8));
    }

    private static void run(String name, Runnable r) {
        Thread t = new Thread(r, name);
        t.setDaemon(true);
        t.start();
    }

    private static void nap(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException ignored) {
        }
    }

    private static void shut(java.io.Closeable c) {
        try {
            if (c != null) c.close();
        } catch (IOException ignored) {
        }
    }

    private static final class Link {
        final Socket s;
        final String peer;
        private final LinkedBlockingQueue<byte[]> q = new LinkedBlockingQueue<>(2000);
        private volatile boolean dead;

        Link(Socket s, String peer) {
            this.s = s;
            this.peer = peer;
        }

        void put(byte[] b) {
            if (s != null && !dead && b.length > 0 && b.length <= MAX && !q.offer(b)) close();
        }

        void pump() {
            try {
                while (!dead) {
                    byte[] b = q.take();
                    if (b.length == 0) return;
                    s.getOutputStream().write(ByteBuffer.allocate(4 + b.length).putInt(b.length).put(b).array());
                }
            } catch (IOException | InterruptedException e) {
                close();
            }
        }

        void close() {
            dead = true;
            q.clear();
            q.offer(new byte[0]);
            shut(s);
        }
    }
}
