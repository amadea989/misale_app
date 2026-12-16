"""Build data/general-roman.json from the compact table below.
Columns: date | id | rank (S solemnity, F feast, M memorial, O optional) | color | flags (L = feast of the Lord) | Swahili | English
"""
import json, sys
R = {"S": "solemnity", "F": "feast", "M": "memorial", "O": "optional_memorial"}
C = {"w": "white", "r": "red", "v": "violet", "g": "green"}
TABLE = """
01-02|st-basil-gregory|M|w||Mt. Basili Mkuu na Mt. Gregori wa Nazianzi, Maaskofu na Walimu wa Kanisa|Saints Basil the Great and Gregory Nazianzen, Bishops and Doctors
01-03|holy-name-of-jesus|O|w||Jina Takatifu la Yesu|The Most Holy Name of Jesus
01-07|st-raymond-of-penyafort|O|w||Mt. Raimundo wa Penyafort, Padre|Saint Raymond of Penyafort, Priest
01-13|st-hilary|O|w||Mt. Hilari, Askofu na Mwalimu wa Kanisa|Saint Hilary, Bishop and Doctor
01-17|st-anthony-abbot|M|w||Mt. Antoni, Abate|Saint Anthony, Abbot
01-20|st-fabian|O|r||Mt. Fabiano, Papa na Shahidi|Saint Fabian, Pope and Martyr
01-20|st-sebastian|O|r||Mt. Sebastiani, Shahidi|Saint Sebastian, Martyr
01-21|st-agnes|M|r||Mt. Agnes, Bikira na Shahidi|Saint Agnes, Virgin and Martyr
01-22|st-vincent-deacon|O|r||Mt. Vinsenti, Shemasi na Shahidi|Saint Vincent, Deacon and Martyr
01-24|st-francis-de-sales|M|w||Mt. Fransisko wa Sales, Askofu na Mwalimu wa Kanisa|Saint Francis de Sales, Bishop and Doctor
01-25|conversion-of-st-paul|F|w||Kuongoka kwa Mt. Paulo, Mtume|The Conversion of Saint Paul the Apostle
01-26|st-timothy-titus|M|w||Mt. Timotheo na Mt. Tito, Maaskofu|Saints Timothy and Titus, Bishops
01-27|st-angela-merici|O|w||Mt. Angela Merici, Bikira|Saint Angela Merici, Virgin
01-28|st-thomas-aquinas|M|w||Mt. Thoma wa Akwino, Padre na Mwalimu wa Kanisa|Saint Thomas Aquinas, Priest and Doctor
01-31|st-john-bosco|M|w||Mt. Yohane Bosko, Padre|Saint John Bosco, Priest
02-02|presentation-of-the-lord|F|w|L|Kutolewa kwa Bwana Hekaluni|The Presentation of the Lord
02-03|st-blaise|O|r||Mt. Blasio, Askofu na Shahidi|Saint Blaise, Bishop and Martyr
02-03|st-ansgar|O|w||Mt. Ansgari, Askofu|Saint Ansgar, Bishop
02-05|st-agatha|M|r||Mt. Agatha, Bikira na Shahidi|Saint Agatha, Virgin and Martyr
02-06|st-paul-miki|M|r||Mt. Paulo Miki na wenzake, Mashahidi|Saint Paul Miki and Companions, Martyrs
02-08|st-jerome-emiliani|O|w||Mt. Jeromu Emiliani|Saint Jerome Emiliani
02-08|st-josephine-bakhita|O|w||Mt. Josefina Bakhita, Bikira|Saint Josephine Bakhita, Virgin
02-10|st-scholastica|M|w||Mt. Skolastika, Bikira|Saint Scholastica, Virgin
02-11|our-lady-of-lourdes|O|w||Bikira Maria wa Lurdi|Our Lady of Lourdes
02-14|st-cyril-methodius|M|w||Mt. Sirili, Mtawa, na Mt. Methodio, Askofu|Saints Cyril, Monk, and Methodius, Bishop
02-17|seven-holy-founders|O|w||Waanzilishi Saba Watakatifu wa Shirika la Watumishi wa Maria|The Seven Holy Founders of the Servite Order
02-21|st-peter-damian|O|w||Mt. Petro Damiani, Askofu na Mwalimu wa Kanisa|Saint Peter Damian, Bishop and Doctor
02-22|chair-of-st-peter|F|w||Ukulu wa Mt. Petro, Mtume|The Chair of Saint Peter the Apostle
02-23|st-polycarp|M|r||Mt. Polikarpo, Askofu na Shahidi|Saint Polycarp, Bishop and Martyr
02-27|st-gregory-of-narek|O|w||Mt. Gregori wa Narek, Abate na Mwalimu wa Kanisa|Saint Gregory of Narek, Abbot and Doctor
03-04|st-casimir|O|w||Mt. Kasimiri|Saint Casimir
03-07|st-perpetua-felicity|M|r||Mt. Perpetua na Mt. Felista, Mashahidi|Saints Perpetua and Felicity, Martyrs
03-08|st-john-of-god|O|w||Mt. Yohane wa Mungu, Mtawa|Saint John of God, Religious
03-09|st-frances-of-rome|O|w||Mt. Fransiska wa Roma, Mtawa|Saint Frances of Rome, Religious
03-17|st-patrick|O|w||Mt. Patrick, Askofu|Saint Patrick, Bishop
03-18|st-cyril-of-jerusalem|O|w||Mt. Sirili wa Yerusalemu, Askofu na Mwalimu wa Kanisa|Saint Cyril of Jerusalem, Bishop and Doctor
03-19|st-joseph|S|w||Mt. Yosefu, Mume wa Bikira Maria|Saint Joseph, Spouse of the Blessed Virgin Mary
03-23|st-turibius|O|w||Mt. Turibio wa Mogrovejo, Askofu|Saint Turibius of Mogrovejo, Bishop
03-25|annunciation|S|w|L|Kupashwa Habari kwa Bwana|The Annunciation of the Lord
04-02|st-francis-of-paola|O|w||Mt. Fransisko wa Paola, Mkaapweke|Saint Francis of Paola, Hermit
04-04|st-isidore|O|w||Mt. Isidori, Askofu na Mwalimu wa Kanisa|Saint Isidore, Bishop and Doctor
04-05|st-vincent-ferrer|O|w||Mt. Vinsenti Ferreri, Padre|Saint Vincent Ferrer, Priest
04-07|st-john-baptist-de-la-salle|M|w||Mt. Yohane Mbatizaji wa La Salle, Padre|Saint John Baptist de la Salle, Priest
04-11|st-stanislaus|M|r||Mt. Stanislaus, Askofu na Shahidi|Saint Stanislaus, Bishop and Martyr
04-13|st-martin-i|O|r||Mt. Martino I, Papa na Shahidi|Saint Martin I, Pope and Martyr
04-21|st-anselm|O|w||Mt. Anselmi, Askofu na Mwalimu wa Kanisa|Saint Anselm, Bishop and Doctor
04-23|st-george|O|r||Mt. Georgi, Shahidi|Saint George, Martyr
04-23|st-adalbert|O|r||Mt. Adalberti, Askofu na Shahidi|Saint Adalbert, Bishop and Martyr
04-24|st-fidelis|O|r||Mt. Fidelis wa Sigmaringen, Padre na Shahidi|Saint Fidelis of Sigmaringen, Priest and Martyr
04-25|st-mark|F|r||Mt. Marko, Mwinjili|Saint Mark, Evangelist
04-28|st-peter-chanel|O|r||Mt. Petro Chanel, Padre na Shahidi|Saint Peter Chanel, Priest and Martyr
04-28|st-louis-de-montfort|O|w||Mt. Ludoviko Maria Grignion wa Montfort, Padre|Saint Louis Grignion de Montfort, Priest
04-29|st-catherine-of-siena|M|w||Mt. Katarina wa Siena, Bikira na Mwalimu wa Kanisa|Saint Catherine of Siena, Virgin and Doctor
04-30|st-pius-v|O|w||Mt. Pius V, Papa|Saint Pius V, Pope
05-01|st-joseph-the-worker|O|w||Mt. Yosefu Mfanyakazi|Saint Joseph the Worker
05-02|st-athanasius|M|w||Mt. Athanasi, Askofu na Mwalimu wa Kanisa|Saint Athanasius, Bishop and Doctor
05-03|st-philip-james|F|r||Mt. Filipo na Mt. Yakobo, Mitume|Saints Philip and James, Apostles
05-10|st-john-of-avila|O|w||Mt. Yohane wa Avila, Padre na Mwalimu wa Kanisa|Saint John of Avila, Priest and Doctor
05-12|st-nereus-achilleus|O|r||Mt. Nereo na Mt. Akile, Mashahidi|Saints Nereus and Achilleus, Martyrs
05-12|st-pancras|O|r||Mt. Pankrasi, Shahidi|Saint Pancras, Martyr
05-13|our-lady-of-fatima|O|w||Bikira Maria wa Fatima|Our Lady of Fatima
05-14|st-matthias|F|r||Mt. Mathia, Mtume|Saint Matthias, Apostle
05-18|st-john-i|O|r||Mt. Yohane I, Papa na Shahidi|Saint John I, Pope and Martyr
05-20|st-bernardine-of-siena|O|w||Mt. Bernardino wa Siena, Padre|Saint Bernardine of Siena, Priest
05-21|st-christopher-magallanes|O|r||Mt. Kristofa Magallanes na wenzake, Mashahidi|Saint Christopher Magallanes and Companions, Martyrs
05-22|st-rita|O|w||Mt. Rita wa Kashia, Mtawa|Saint Rita of Cascia, Religious
05-25|st-bede|O|w||Mt. Beda Mheshimiwa, Padre na Mwalimu wa Kanisa|Saint Bede the Venerable, Priest and Doctor
05-25|st-gregory-vii|O|w||Mt. Gregori VII, Papa|Saint Gregory VII, Pope
05-25|st-mary-magdalene-de-pazzi|O|w||Mt. Maria Magdalena wa Pazzi, Bikira|Saint Mary Magdalene de' Pazzi, Virgin
05-26|st-philip-neri|M|w||Mt. Filipo Neri, Padre|Saint Philip Neri, Priest
05-27|st-augustine-of-canterbury|O|w||Mt. Agostino wa Canterbury, Askofu|Saint Augustine of Canterbury, Bishop
05-29|st-paul-vi|O|w||Mt. Paulo VI, Papa|Saint Paul VI, Pope
05-31|visitation|F|w||Bikira Maria Kumtembelea Elizabeti|The Visitation of the Blessed Virgin Mary
06-01|st-justin|M|r||Mt. Justino, Shahidi|Saint Justin, Martyr
06-02|st-marcellinus-peter|O|r||Mt. Marselino na Mt. Petro, Mashahidi|Saints Marcellinus and Peter, Martyrs
06-03|st-charles-lwanga|M|r||Mt. Karoli Lwanga na wenzake, Mashahidi wa Uganda|Saint Charles Lwanga and Companions, Martyrs of Uganda
06-05|st-boniface|M|r||Mt. Bonifasi, Askofu na Shahidi|Saint Boniface, Bishop and Martyr
06-06|st-norbert|O|w||Mt. Norberti, Askofu|Saint Norbert, Bishop
06-09|st-ephrem|O|w||Mt. Efremu, Shemasi na Mwalimu wa Kanisa|Saint Ephrem, Deacon and Doctor
06-11|st-barnabas|M|r||Mt. Barnaba, Mtume|Saint Barnabas, Apostle
06-13|st-anthony-of-padua|M|w||Mt. Antoni wa Padua, Padre na Mwalimu wa Kanisa|Saint Anthony of Padua, Priest and Doctor
06-19|st-romuald|O|w||Mt. Romualdo, Abate|Saint Romuald, Abbot
06-21|st-aloysius-gonzaga|M|w||Mt. Aloisi Gonzaga, Mtawa|Saint Aloysius Gonzaga, Religious
06-22|st-paulinus-of-nola|O|w||Mt. Paulino wa Nola, Askofu|Saint Paulinus of Nola, Bishop
06-22|st-john-fisher-thomas-more|O|r||Mt. Yohane Fisher, Askofu, na Mt. Thomas More, Mashahidi|Saints John Fisher, Bishop, and Thomas More, Martyrs
06-24|nativity-of-john-the-baptist|S|w||Kuzaliwa kwa Mt. Yohane Mbatizaji|The Nativity of Saint John the Baptist
06-27|st-cyril-of-alexandria|O|w||Mt. Sirili wa Aleksandria, Askofu na Mwalimu wa Kanisa|Saint Cyril of Alexandria, Bishop and Doctor
06-28|st-irenaeus|M|r||Mt. Irenei, Askofu, Shahidi na Mwalimu wa Kanisa|Saint Irenaeus, Bishop, Martyr and Doctor
06-29|sts-peter-and-paul|S|r||Mt. Petro na Mt. Paulo, Mitume|Saints Peter and Paul, Apostles
06-30|first-martyrs-of-rome|O|r||Mashahidi wa Kwanza wa Kanisa la Roma|The First Martyrs of the Holy Roman Church
07-03|st-thomas-apostle|F|r||Mt. Tomaso, Mtume|Saint Thomas, Apostle
07-04|st-elizabeth-of-portugal|O|w||Mt. Elizabeti wa Ureno|Saint Elizabeth of Portugal
07-05|st-anthony-zaccaria|O|w||Mt. Antoni Maria Zakaria, Padre|Saint Anthony Zaccaria, Priest
07-06|st-maria-goretti|O|r||Mt. Maria Goretti, Bikira na Shahidi|Saint Maria Goretti, Virgin and Martyr
07-09|st-augustine-zhao-rong|O|r||Mt. Agostino Zhao Rong na wenzake, Mashahidi|Saint Augustine Zhao Rong and Companions, Martyrs
07-11|st-benedict|M|w||Mt. Benedikto, Abate|Saint Benedict, Abbot
07-13|st-henry|O|w||Mt. Henriko|Saint Henry
07-14|st-camillus|O|w||Mt. Kamili wa Lellis, Padre|Saint Camillus de Lellis, Priest
07-15|st-bonaventure|M|w||Mt. Bonaventura, Askofu na Mwalimu wa Kanisa|Saint Bonaventure, Bishop and Doctor
07-16|our-lady-of-mount-carmel|O|w||Bikira Maria wa Mlima Karmeli|Our Lady of Mount Carmel
07-20|st-apollinaris|O|r||Mt. Apolinari, Askofu na Shahidi|Saint Apollinaris, Bishop and Martyr
07-21|st-lawrence-of-brindisi|O|w||Mt. Laurenti wa Brindisi, Padre na Mwalimu wa Kanisa|Saint Lawrence of Brindisi, Priest and Doctor
07-22|st-mary-magdalene|F|w||Mt. Maria Magdalena|Saint Mary Magdalene
07-23|st-bridget|O|w||Mt. Brigita, Mtawa|Saint Bridget, Religious
07-24|st-sharbel|O|w||Mt. Sharbel Makhluf, Padre|Saint Sharbel Makhluf, Priest
07-25|st-james-apostle|F|r||Mt. Yakobo, Mtume|Saint James, Apostle
07-26|sts-joachim-and-anne|M|w||Mt. Yoakimu na Mt. Anna, Wazazi wa Bikira Maria|Saints Joachim and Anne, Parents of the Blessed Virgin Mary
07-29|sts-martha-mary-lazarus|M|w||Mt. Marta, Maria na Lazaro|Saints Martha, Mary and Lazarus
07-30|st-peter-chrysologus|O|w||Mt. Petro Krisologo, Askofu na Mwalimu wa Kanisa|Saint Peter Chrysologus, Bishop and Doctor
07-31|st-ignatius-of-loyola|M|w||Mt. Ignasi wa Loyola, Padre|Saint Ignatius of Loyola, Priest
08-01|st-alphonsus-liguori|M|w||Mt. Alfonsi Maria wa Liguori, Askofu na Mwalimu wa Kanisa|Saint Alphonsus Liguori, Bishop and Doctor
08-02|st-eusebius|O|w||Mt. Eusebio wa Vercelli, Askofu|Saint Eusebius of Vercelli, Bishop
08-02|st-peter-julian-eymard|O|w||Mt. Petro Juliani Eymard, Padre|Saint Peter Julian Eymard, Priest
08-04|st-john-vianney|M|w||Mt. Yohane Maria Vianney, Padre|Saint John Vianney, Priest
08-05|dedication-of-st-mary-major|O|w||Kutabaruku Kanisa Kuu la Mt. Maria Mkuu|The Dedication of the Basilica of Saint Mary Major
08-06|transfiguration|F|w|L|Kugeuka Sura kwa Bwana|The Transfiguration of the Lord
08-07|st-sixtus-ii|O|r||Mt. Sisto II, Papa, na wenzake, Mashahidi|Saint Sixtus II, Pope, and Companions, Martyrs
08-07|st-cajetan|O|w||Mt. Kayetano, Padre|Saint Cajetan, Priest
08-08|st-dominic|M|w||Mt. Dominiko, Padre|Saint Dominic, Priest
08-09|st-teresa-benedicta|O|r||Mt. Teresa Benedikta wa Msalaba, Bikira na Shahidi|Saint Teresa Benedicta of the Cross, Virgin and Martyr
08-10|st-lawrence|F|r||Mt. Laurenti, Shemasi na Shahidi|Saint Lawrence, Deacon and Martyr
08-11|st-clare|M|w||Mt. Klara, Bikira|Saint Clare, Virgin
08-12|st-jane-frances-de-chantal|O|w||Mt. Yohana Fransiska wa Chantal, Mtawa|Saint Jane Frances de Chantal, Religious
08-13|sts-pontian-hippolytus|O|r||Mt. Ponsiano, Papa, na Mt. Hipolito, Padre, Mashahidi|Saints Pontian, Pope, and Hippolytus, Priest, Martyrs
08-14|st-maximilian-kolbe|M|r||Mt. Maksimiliani Maria Kolbe, Padre na Shahidi|Saint Maximilian Kolbe, Priest and Martyr
08-15|assumption|S|w||Kupalizwa Mbinguni kwa Bikira Maria|The Assumption of the Blessed Virgin Mary
08-16|st-stephen-of-hungary|O|w||Mt. Stefano wa Hungaria|Saint Stephen of Hungary
08-19|st-john-eudes|O|w||Mt. Yohane Eudes, Padre|Saint John Eudes, Priest
08-20|st-bernard|M|w||Mt. Bernardo, Abate na Mwalimu wa Kanisa|Saint Bernard, Abbot and Doctor
08-21|st-pius-x|M|w||Mt. Pius X, Papa|Saint Pius X, Pope
08-22|queenship-of-mary|M|w||Bikira Maria Malkia|The Queenship of the Blessed Virgin Mary
08-23|st-rose-of-lima|O|w||Mt. Rosa wa Lima, Bikira|Saint Rose of Lima, Virgin
08-24|st-bartholomew|F|r||Mt. Bartolomayo, Mtume|Saint Bartholomew, Apostle
08-25|st-louis|O|w||Mt. Ludoviko|Saint Louis
08-25|st-joseph-calasanz|O|w||Mt. Yosefu wa Kalasanzi, Padre|Saint Joseph Calasanz, Priest
08-27|st-monica|M|w||Mt. Monika|Saint Monica
08-28|st-augustine|M|w||Mt. Agostino, Askofu na Mwalimu wa Kanisa|Saint Augustine, Bishop and Doctor
08-29|passion-of-john-the-baptist|M|r||Mateso ya Mt. Yohane Mbatizaji|The Passion of Saint John the Baptist
09-03|st-gregory-the-great|M|w||Mt. Gregori Mkuu, Papa na Mwalimu wa Kanisa|Saint Gregory the Great, Pope and Doctor
09-08|nativity-of-mary|F|w||Kuzaliwa kwa Bikira Maria|The Nativity of the Blessed Virgin Mary
09-09|st-peter-claver|O|w||Mt. Petro Klaveri, Padre|Saint Peter Claver, Priest
09-12|holy-name-of-mary|O|w||Jina Takatifu la Maria|The Most Holy Name of Mary
09-13|st-john-chrysostom|M|w||Mt. Yohane Krisostomo, Askofu na Mwalimu wa Kanisa|Saint John Chrysostom, Bishop and Doctor
09-14|exaltation-of-the-cross|F|r|L|Kutukuka kwa Msalaba Mtakatifu|The Exaltation of the Holy Cross
09-15|our-lady-of-sorrows|M|w||Bikira Maria wa Mateso|Our Lady of Sorrows
09-16|sts-cornelius-cyprian|M|r||Mt. Kornelio, Papa, na Mt. Kipriani, Askofu, Mashahidi|Saints Cornelius, Pope, and Cyprian, Bishop, Martyrs
09-17|st-robert-bellarmine|O|w||Mt. Roberto Belarmino, Askofu na Mwalimu wa Kanisa|Saint Robert Bellarmine, Bishop and Doctor
09-17|st-hildegard|O|w||Mt. Hildegardi wa Bingen, Bikira na Mwalimu wa Kanisa|Saint Hildegard of Bingen, Virgin and Doctor
09-19|st-januarius|O|r||Mt. Yanuario, Askofu na Shahidi|Saint Januarius, Bishop and Martyr
09-20|st-andrew-kim|M|r||Mt. Andrea Kim Tae-gon, Mt. Paulo Chong Ha-sang na wenzao, Mashahidi|Saints Andrew Kim Tae-gon, Paul Chong Ha-sang and Companions, Martyrs
09-21|st-matthew|F|r||Mt. Mathayo, Mtume na Mwinjili|Saint Matthew, Apostle and Evangelist
09-23|st-pio|M|w||Mt. Pio wa Pietrelcina, Padre|Saint Pius of Pietrelcina, Priest
09-26|sts-cosmas-damian|O|r||Mt. Kosma na Mt. Damiano, Mashahidi|Saints Cosmas and Damian, Martyrs
09-27|st-vincent-de-paul|M|w||Mt. Vinsenti wa Paulo, Padre|Saint Vincent de Paul, Priest
09-28|st-wenceslaus|O|r||Mt. Wenseslao, Shahidi|Saint Wenceslaus, Martyr
09-28|st-lawrence-ruiz|O|r||Mt. Laurenti Ruiz na wenzake, Mashahidi|Saint Lawrence Ruiz and Companions, Martyrs
09-29|archangels|F|w||Malaika Wakuu Mikaeli, Gabrieli na Rafaeli|Saints Michael, Gabriel and Raphael, Archangels
09-30|st-jerome|M|w||Mt. Jeromu, Padre na Mwalimu wa Kanisa|Saint Jerome, Priest and Doctor
10-01|st-therese-of-lisieux|M|w||Mt. Teresa wa Mtoto Yesu, Bikira na Mwalimu wa Kanisa|Saint Thérèse of the Child Jesus, Virgin and Doctor
10-02|guardian-angels|M|w||Malaika Walinzi Watakatifu|The Holy Guardian Angels
10-04|st-francis-of-assisi|M|w||Mt. Fransisko wa Asizi|Saint Francis of Assisi
10-05|st-faustina|O|w||Mt. Faustina Kowalska, Bikira|Saint Faustina Kowalska, Virgin
10-06|st-bruno|O|w||Mt. Bruno, Padre|Saint Bruno, Priest
10-07|our-lady-of-the-rosary|M|w||Bikira Maria wa Rozari|Our Lady of the Rosary
10-09|st-denis|O|r||Mt. Dionisi, Askofu, na wenzake, Mashahidi|Saint Denis, Bishop, and Companions, Martyrs
10-09|st-john-leonardi|O|w||Mt. Yohane Leonardi, Padre|Saint John Leonardi, Priest
10-11|st-john-xxiii|O|w||Mt. Yohane XXIII, Papa|Saint John XXIII, Pope
10-14|st-callistus|O|r||Mt. Kalisto I, Papa na Shahidi|Saint Callistus I, Pope and Martyr
10-15|st-teresa-of-avila|M|w||Mt. Teresa wa Yesu (wa Avila), Bikira na Mwalimu wa Kanisa|Saint Teresa of Jesus, Virgin and Doctor
10-16|st-hedwig|O|w||Mt. Hedwigi, Mtawa|Saint Hedwig, Religious
10-16|st-margaret-mary-alacoque|O|w||Mt. Margareta Maria Alakoki, Bikira|Saint Margaret Mary Alacoque, Virgin
10-17|st-ignatius-of-antioch|M|r||Mt. Ignasi wa Antiokia, Askofu na Shahidi|Saint Ignatius of Antioch, Bishop and Martyr
10-18|st-luke|F|r||Mt. Luka, Mwinjili|Saint Luke, Evangelist
10-19|sts-john-de-brebeuf-isaac-jogues|O|r||Mt. Yohane wa Brebeuf, Mt. Isaka Jogues na wenzao, Mashahidi|Saints John de Brébeuf, Isaac Jogues and Companions, Martyrs
10-19|st-paul-of-the-cross|O|w||Mt. Paulo wa Msalaba, Padre|Saint Paul of the Cross, Priest
10-22|st-john-paul-ii|O|w||Mt. Yohane Paulo II, Papa|Saint John Paul II, Pope
10-23|st-john-of-capistrano|O|w||Mt. Yohane wa Kapistrano, Padre|Saint John of Capistrano, Priest
10-24|st-anthony-mary-claret|O|w||Mt. Antoni Maria Klareti, Askofu|Saint Anthony Mary Claret, Bishop
10-28|sts-simon-and-jude|F|r||Mt. Simoni na Mt. Yuda, Mitume|Saints Simon and Jude, Apostles
11-01|all-saints|S|w||Watakatifu Wote|All Saints
11-02|all-souls|S|v||Kuwakumbuka Marehemu Wote Waamini|The Commemoration of All the Faithful Departed
11-03|st-martin-de-porres|O|w||Mt. Martino wa Porres, Mtawa|Saint Martin de Porres, Religious
11-04|st-charles-borromeo|M|w||Mt. Karoli Borromeo, Askofu|Saint Charles Borromeo, Bishop
11-09|dedication-of-the-lateran|F|w|L|Kutabaruku Kanisa Kuu la Laterani|The Dedication of the Lateran Basilica
11-10|st-leo-the-great|M|w||Mt. Leo Mkuu, Papa na Mwalimu wa Kanisa|Saint Leo the Great, Pope and Doctor
11-11|st-martin-of-tours|M|w||Mt. Martino wa Tours, Askofu|Saint Martin of Tours, Bishop
11-12|st-josaphat|M|r||Mt. Yosafati, Askofu na Shahidi|Saint Josaphat, Bishop and Martyr
11-15|st-albert-the-great|O|w||Mt. Alberto Mkuu, Askofu na Mwalimu wa Kanisa|Saint Albert the Great, Bishop and Doctor
11-16|st-margaret-of-scotland|O|w||Mt. Margareta wa Uskoti|Saint Margaret of Scotland
11-16|st-gertrude|O|w||Mt. Gertruda, Bikira|Saint Gertrude, Virgin
11-17|st-elizabeth-of-hungary|M|w||Mt. Elizabeti wa Hungaria, Mtawa|Saint Elizabeth of Hungary, Religious
11-18|dedication-of-sts-peter-paul-basilicas|O|w||Kutabaruku Makanisa Makuu ya Mt. Petro na Mt. Paulo|The Dedication of the Basilicas of Saints Peter and Paul
11-21|presentation-of-mary|M|w||Kutolewa kwa Bikira Maria Hekaluni|The Presentation of the Blessed Virgin Mary
11-22|st-cecilia|M|r||Mt. Sesilia, Bikira na Shahidi|Saint Cecilia, Virgin and Martyr
11-23|st-clement-i|O|r||Mt. Klementi I, Papa na Shahidi|Saint Clement I, Pope and Martyr
11-23|st-columban|O|w||Mt. Kolumbani, Abate|Saint Columban, Abbot
11-24|st-andrew-dung-lac|M|r||Mt. Andrea Dung-Lac na wenzake, Mashahidi|Saint Andrew Dung-Lac and Companions, Martyrs
11-25|st-catherine-of-alexandria|O|r||Mt. Katarina wa Aleksandria, Bikira na Shahidi|Saint Catherine of Alexandria, Virgin and Martyr
11-30|st-andrew|F|r||Mt. Andrea, Mtume|Saint Andrew, Apostle
12-03|st-francis-xavier|M|w||Mt. Fransisko Ksaveri, Padre|Saint Francis Xavier, Priest
12-04|st-john-damascene|O|w||Mt. Yohane wa Damasko, Padre na Mwalimu wa Kanisa|Saint John Damascene, Priest and Doctor
12-06|st-nicholas|O|w||Mt. Nikolasi, Askofu|Saint Nicholas, Bishop
12-07|st-ambrose|M|w||Mt. Ambrosi, Askofu na Mwalimu wa Kanisa|Saint Ambrose, Bishop and Doctor
12-08|immaculate-conception|S|w||Bikira Maria Mkingiwa Dhambi ya Asili|The Immaculate Conception of the Blessed Virgin Mary
12-09|st-juan-diego|O|w||Mt. Yohane Diego Cuauhtlatoatzin|Saint Juan Diego Cuauhtlatoatzin
12-10|our-lady-of-loreto|O|w||Bikira Maria wa Loreto|Our Lady of Loreto
12-11|st-damasus|O|w||Mt. Damaso I, Papa|Saint Damasus I, Pope
12-12|our-lady-of-guadalupe|O|w||Bikira Maria wa Guadalupe|Our Lady of Guadalupe
12-13|st-lucy|M|r||Mt. Lusia, Bikira na Shahidi|Saint Lucy, Virgin and Martyr
12-14|st-john-of-the-cross|M|w||Mt. Yohane wa Msalaba, Padre na Mwalimu wa Kanisa|Saint John of the Cross, Priest and Doctor
12-21|st-peter-canisius|O|w||Mt. Petro Kanisi, Padre na Mwalimu wa Kanisa|Saint Peter Canisius, Priest and Doctor
12-23|st-john-of-kanty|O|w||Mt. Yohane wa Kanty, Padre|Saint John of Kanty, Priest
12-26|st-stephen|F|r||Mt. Stefano, Shahidi wa Kwanza|Saint Stephen, the First Martyr
12-27|st-john-apostle|F|w||Mt. Yohane, Mtume na Mwinjili|Saint John, Apostle and Evangelist
12-28|holy-innocents|F|r||Watoto Watakatifu Wasio na Hatia, Mashahidi|The Holy Innocents, Martyrs
12-29|st-thomas-becket|O|r||Mt. Thomas Becket, Askofu na Shahidi|Saint Thomas Becket, Bishop and Martyr
12-31|st-sylvester-i|O|w||Mt. Silvesta I, Papa|Saint Sylvester I, Pope
pentecost+1|mary-mother-of-the-church|M|w||Bikira Maria, Mama wa Kanisa|The Blessed Virgin Mary, Mother of the Church
pentecost+20|immaculate-heart-of-mary|M|w||Moyo Safi wa Bikira Maria|The Immaculate Heart of the Blessed Virgin Mary
"""
entries = []
for line in TABLE.strip().splitlines():
    date, id_, rank, color, flags, sw, en = line.split("|")
    e = {"id": id_, "date": date, "rank": R[rank], "color": C[color], "name": {"sw": sw, "en": en}}
    if "L" in flags: e["lord"] = True
    if id_ == "all-souls": e["altColors"] = ["black"]
    entries.append(e)
ids = [e["id"] for e in entries]
assert len(ids) == len(set(ids)), "duplicate id"
layer = {
    "scope": "universal",
    "name": {"sw": "Kalenda ya Jumla ya Kanisa la Roma", "en": "General Roman Calendar"},
    "source": "Roman Missal, 3rd typical edition (2008), with later additions by the Dicastery for Divine Worship up to 2021. Saint names in Swahili are our working spellings: check against the TEC Missal (Misale ya Altare).",
    "entries": entries,
}
json.dump(layer, open(sys.argv[1], "w"), ensure_ascii=False, indent=1)
print(len(entries), "entries")
