"""Doku katmanlarının ortak dizin listesi (Python + TS tarafı aynı sırayı kullanır)."""
NAMES = ("PLASTER ASHLAR RUBBLE BRICK ALMASIK PLANK BEAM ROOFTILE "
         "SHINGLE THATCH LEAD TURF FELT KILIM GOLD STEEL "
         "LEATHER CLOTH SKIN HAIR KAWARA MARBLE SOIL HAY "
         "LEAF BARK ROCK ORE CHAIN LAMELLAR IZNIK WINDOW "
         "RUMI CARVED NEEDLE SHOJI COBBLE FLAT LOGWALL STRAWWALL "
         "BLOSSOM SLATE HUS PALMIYE "
         # saydam kartlar: 44-51 (gölgelendirici bu aralığı bilir)
         "LEAFC BIRCHC PINEC FIRC PALMC BLOSSOMC BAMBOOC WHEATC "
         "TURKUAZ TASOYMA SIRLI LAKE BOYALI KUMTASI PIETRA JALI KECENAK KUMAS BRIGAN FILDERI").split()
globals().update({n: i for i, n in enumerate(NAMES)})
TERRAIN = "GRASS STEPPE DIRT SAND CLIFF SNOW FOREST PEBBLE FURROW MOSS".split()
# arma basılı kumaş: 64 + devlet * 2 + (0 dış süsleriyle, 1 sade). Deseni arma dokusundan (arma.cjs), kumaşı CLOTH katmanından gelir
DEVLET = "osm sel gok mog bab cin jap biz vik ing".split()
ARMA = 64
