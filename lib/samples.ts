export const ALLEGRO = `$PACKAGES
K555TM2! K555TM2; DD1
KP153IE2! KP153IE2; DD2
K561LA7! KP1533LA3; DD3
KP1533KP12! KP1533KP12; DD4
MLT0125! MLT0125; R1
MLT0125! MLT0125; R2
SNP4! SNP4; X1
$NETS
N00704;  DD1.2 DD1.6
N00769;  DD1.9 DD1.3 DD4.6 DD4.5
N00834;  R1.1 DD1.1 DD1.4
N00605;  DD1.5 DD2.14
N01090;  DD3.11 DD4.11
107;  DD1.7 DD4.16 DD3.7 DD2.5,
     DD2.2 DD2.3 X1.4 DD4.3,
     DD4.1 DD4.15 DD2.7 DD2.6
114;  DD4.8 DD1.14 DD2.10 DD3.14,
     R1.2 R2.2 X1.2 DD4.4
N01168;  DD3.13 DD4.13 DD4.10 DD3.12,
     DD4.12 X1.1
N01245;  DD1.10 R2.1 DD1.13
N01456;  DD1.12 DD1.8
N01639;  DD4.14 DD2.9
N01521;  DD4.9 DD1.11
N01707;  DD4.2 DD2.8
N01775;  DD2.1 DD2.12
N01580;  DD4.7 X1.3
$END`
export const CALAY = `/107      DD1(7) DD4(3) DD4(1) DD4(16) DD3(7) DD2(2) DD2(3) DD2(6),
          DD2(7) DD2(5) DD4(15) X1(4);
/114      DD1(14) DD4(4) DD4(8) DD3(14) DD2(10) R1(2) R2(2) X1(2);
/N00605   DD1(5) DD2(14);
/N00704   DD1(2) DD1(6);
/N00769   DD1(3) DD4(6) DD4(5) DD1(9);
/N00834   DD1(1) DD1(4) R1(1);
/N01090   DD3(11) DD4(11);
/N01168   DD3(12) DD3(13) X1(1) DD4(10) DD4(12) DD4(13);
/N01245   DD1(13) DD1(10) R2(1);
/N01456   DD1(12) DD1(8);
/N01521   DD1(11) DD4(9);
/N01580   DD4(7) X1(3);
/N01639   DD2(9) DD4(14);
/N01707   DD2(8) DD4(2);
/N01775   DD2(1) DD2(12);`

// Тестовый файл из отчёта (14 элементов, 41 вывод, 10 цепей) в форматах Allegro и EDIF
export const ALLEGRO_1 = `$PACKAGES
K10-17! 39mk; C1
K10-17! 39mk; C2
K561TB1! K561TB1; DD1
L-1344YT! L-1344YT; HL1
MLT! 510k; R1
MLT! 510k; R2
MLT! 1k; R3
KM1-I! SB; SB1
KM1-I! SB; SB2
KD510A! KD510A; VD1
KD510A! KD510A; VD2
KD510A! KD510A; VD3
KD510A! KD510A; VD4
SNP! SNP; X1
$NETS
16;  DD1.16 DD1.5 SB2.1 HL1.1,
     DD1.6
8;  DD1.8 DD1.11 DD1.4 X1.2,
     DD1.7 SB1.2 C2.1 C1.1,
     DD1.10 DD1.13
N00559;  VD2.2 SB1.1 VD1.2
N00601;  DD1.9 VD4.1 C2.2 VD2.1,
     R2.1
N00732;  VD4.2 R2.2 DD1.14
N00857;  VD3.2 DD1.3 DD1.15 R1.2
N00793;  VD3.1 R1.1 DD1.12 VD1.1,
     C1.2
N01153;  DD1.1 R3.1
N01299;  SB2.2 X1.1
N01417;  HL1.2 R3.2
$END`
export const EDIF_1 = `(edif allegro_1
  (edifVersion 2 0 0)
  (edifLevel 0)
  (keywordMap (keywordLevel 0))
  (status
    (written
      (timeStamp 2026 10 8 15 0 0)
      (program "pcb-app" (version "1.0"))
      (author "student")))
  (library PARTS
    (edifLevel 0)
    (technology (numberDefinition))
    (cell K10_17_39mk (cellType GENERIC)
      (view NETLIST (viewType NETLIST)
        (interface
          (port (rename P1 "1") (direction INOUT))
          (port (rename P2 "2") (direction INOUT))
        )))
    (cell K561TB1_K561TB1 (cellType GENERIC)
      (view NETLIST (viewType NETLIST)
        (interface
          (port (rename P1 "1") (direction INOUT))
          (port (rename P3 "3") (direction INOUT))
          (port (rename P4 "4") (direction INOUT))
          (port (rename P5 "5") (direction INOUT))
          (port (rename P6 "6") (direction INOUT))
          (port (rename P7 "7") (direction INOUT))
          (port (rename P8 "8") (direction INOUT))
          (port (rename P9 "9") (direction INOUT))
          (port (rename P10 "10") (direction INOUT))
          (port (rename P11 "11") (direction INOUT))
          (port (rename P12 "12") (direction INOUT))
          (port (rename P13 "13") (direction INOUT))
          (port (rename P14 "14") (direction INOUT))
          (port (rename P15 "15") (direction INOUT))
          (port (rename P16 "16") (direction INOUT))
        )))
    (cell L_1344YT_L_1344YT (cellType GENERIC)
      (view NETLIST (viewType NETLIST)
        (interface
          (port (rename P1 "1") (direction INOUT))
          (port (rename P2 "2") (direction INOUT))
        )))
    (cell MLT_510k (cellType GENERIC)
      (view NETLIST (viewType NETLIST)
        (interface
          (port (rename P1 "1") (direction INOUT))
          (port (rename P2 "2") (direction INOUT))
        )))
    (cell MLT_1k (cellType GENERIC)
      (view NETLIST (viewType NETLIST)
        (interface
          (port (rename P1 "1") (direction INOUT))
          (port (rename P2 "2") (direction INOUT))
        )))
    (cell KM1_I_SB (cellType GENERIC)
      (view NETLIST (viewType NETLIST)
        (interface
          (port (rename P1 "1") (direction INOUT))
          (port (rename P2 "2") (direction INOUT))
        )))
    (cell KD510A_KD510A (cellType GENERIC)
      (view NETLIST (viewType NETLIST)
        (interface
          (port (rename P1 "1") (direction INOUT))
          (port (rename P2 "2") (direction INOUT))
        )))
    (cell SNP_SNP (cellType GENERIC)
      (view NETLIST (viewType NETLIST)
        (interface
          (port (rename P1 "1") (direction INOUT))
          (port (rename P2 "2") (direction INOUT))
        )))
  )
  (library DESIGNS
    (edifLevel 0)
    (technology (numberDefinition))
    (cell TOP (cellType GENERIC)
      (view NETLIST (viewType NETLIST)
        (interface)
        (contents
          (instance C1 (viewRef NETLIST (cellRef K10_17_39mk (libraryRef PARTS))))
          (instance C2 (viewRef NETLIST (cellRef K10_17_39mk (libraryRef PARTS))))
          (instance DD1 (viewRef NETLIST (cellRef K561TB1_K561TB1 (libraryRef PARTS))))
          (instance HL1 (viewRef NETLIST (cellRef L_1344YT_L_1344YT (libraryRef PARTS))))
          (instance R1 (viewRef NETLIST (cellRef MLT_510k (libraryRef PARTS))))
          (instance R2 (viewRef NETLIST (cellRef MLT_510k (libraryRef PARTS))))
          (instance R3 (viewRef NETLIST (cellRef MLT_1k (libraryRef PARTS))))
          (instance SB1 (viewRef NETLIST (cellRef KM1_I_SB (libraryRef PARTS))))
          (instance SB2 (viewRef NETLIST (cellRef KM1_I_SB (libraryRef PARTS))))
          (instance VD1 (viewRef NETLIST (cellRef KD510A_KD510A (libraryRef PARTS))))
          (instance VD2 (viewRef NETLIST (cellRef KD510A_KD510A (libraryRef PARTS))))
          (instance VD3 (viewRef NETLIST (cellRef KD510A_KD510A (libraryRef PARTS))))
          (instance VD4 (viewRef NETLIST (cellRef KD510A_KD510A (libraryRef PARTS))))
          (instance X1 (viewRef NETLIST (cellRef SNP_SNP (libraryRef PARTS))))
          (net (rename N_16 "16")
            (joined
              (portRef P16 (instanceRef DD1))
              (portRef P5 (instanceRef DD1))
              (portRef P1 (instanceRef SB2))
              (portRef P1 (instanceRef HL1))
              (portRef P6 (instanceRef DD1))
            ))
          (net (rename N_8 "8")
            (joined
              (portRef P8 (instanceRef DD1))
              (portRef P11 (instanceRef DD1))
              (portRef P4 (instanceRef DD1))
              (portRef P2 (instanceRef X1))
              (portRef P7 (instanceRef DD1))
              (portRef P2 (instanceRef SB1))
              (portRef P1 (instanceRef C2))
              (portRef P1 (instanceRef C1))
              (portRef P10 (instanceRef DD1))
              (portRef P13 (instanceRef DD1))
            ))
          (net (rename N_N00559 "N00559")
            (joined
              (portRef P2 (instanceRef VD2))
              (portRef P1 (instanceRef SB1))
              (portRef P2 (instanceRef VD1))
            ))
          (net (rename N_N00601 "N00601")
            (joined
              (portRef P9 (instanceRef DD1))
              (portRef P1 (instanceRef VD4))
              (portRef P2 (instanceRef C2))
              (portRef P1 (instanceRef VD2))
              (portRef P1 (instanceRef R2))
            ))
          (net (rename N_N00732 "N00732")
            (joined
              (portRef P2 (instanceRef VD4))
              (portRef P2 (instanceRef R2))
              (portRef P14 (instanceRef DD1))
            ))
          (net (rename N_N00857 "N00857")
            (joined
              (portRef P2 (instanceRef VD3))
              (portRef P3 (instanceRef DD1))
              (portRef P15 (instanceRef DD1))
              (portRef P2 (instanceRef R1))
            ))
          (net (rename N_N00793 "N00793")
            (joined
              (portRef P1 (instanceRef VD3))
              (portRef P1 (instanceRef R1))
              (portRef P12 (instanceRef DD1))
              (portRef P1 (instanceRef VD1))
              (portRef P2 (instanceRef C1))
            ))
          (net (rename N_N01153 "N01153")
            (joined
              (portRef P1 (instanceRef DD1))
              (portRef P1 (instanceRef R3))
            ))
          (net (rename N_N01299 "N01299")
            (joined
              (portRef P2 (instanceRef SB2))
              (portRef P1 (instanceRef X1))
            ))
          (net (rename N_N01417 "N01417")
            (joined
              (portRef P2 (instanceRef HL1))
              (portRef P2 (instanceRef R3))
            ))
        ))))
  (design allegro_1
    (cellRef TOP (libraryRef DESIGNS))))`
