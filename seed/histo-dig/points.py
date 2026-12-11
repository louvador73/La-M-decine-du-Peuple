import json
P=[
 ("oeso_estomac-008-004","Œsophage (veau), coupe transversale",[],[
   (25,46,"Muqueuse (épithélium pavimenteux stratifié)"),(42,34,"Sous-muqueuse"),(88,42,"Musculeuse"),(96,7,"Adventice"),(20,68,"Lumière")]),
 ("oeso_estomac-010-006","Épithélium œsophagien, fort grossissement",[],[
   (55,15,"Couche basale (zone mitotique)"),(55,47,"Couche intermédiaire (cellules claires, glycogène)"),(55,88,"Couche superficielle (cellules aplaties non kératinisées)")]),
 ("oeso_estomac-008-003","Paroi de l'œsophage",[],[
   (10,55,"Épithélium pavimenteux stratifié non kératinisé"),(22,40,"Sous-muqueuse avec glandes œsophagiennes"),(45,55,"Musculeuse"),(86,30,"Adventice")]),
 ("oeso_estomac-012-009","Sous-muqueuse de l'œsophage",[],[
   (45,37,"Fibres conjonctives (collagène, élastine)"),(66,45,"Veine gorgée d'hématies"),(32,63,"Artériole (paroi musculaire épaisse)")]),
 ("oeso_estomac-017-018","Jonction œso-gastrique (ligne Z)",[],[
   (30,40,"Muqueuse gastrique : épithélium prismatique simple et glandes"),(68,55,"Épithélium pavimenteux stratifié de l'œsophage"),(15,82,"Chorion")]),
 ("oeso_estomac-016-016","Adventice de l'œsophage",[],[
   (77,14,"Artère à paroi musculaire épaisse"),(13,20,"Vaisseau rempli d'hématies"),(40,72,"Filet nerveux"),(30,8,"Adipocytes")]),
 ("oeso_estomac-025-033","Glande fundique",[],[(40,55,"Cellule pariétale (bordante)")]),
 ("oeso_estomac-024-030","Glande fundique",[],[(49,50,"Cellule principale")]),
 ("oeso_estomac-028-039","Fond de la muqueuse fundique",[],[(22,38,"Glandes fundiques"),(43,70,"Couche lymphoïde de la muqueuse")]),
 ("oeso_estomac-030-044","Paroi gastrique externe",[],[(70,31,"Séreuse (mésothélium)"),(40,45,"Musculeuse (muscle lisse)")]),
 ("oeso_estomac-035-053","Jonction gastro-duodénale",[(13,7,21,14),(22,36,35,45),(68,52,74,59),(64,60,69,67),(69,73,79,80),(70,82,79,90)],[
   (9,8,"Muqueuse gastrique"),(30,52,"Sphincter pylorique"),(66,50,"Villosités duodénales"),(60,66,"Glandes de Brunner"),(86,76,"Couche musculaire circulaire"),(86,87,"Couche musculaire longitudinale")]),
 ("grele_colon-009-005","Villosités de l'intestin grêle",[(48,4,100,92),(10,12,16,19),(30,21,36,28),(32,54,39,61),(7,81,13,89),(13,85,18,92),(22,93,30,100)],[
   (39,14,"Épithélium de surface (entérocytes)"),(33,40,"Axe conjonctif de la villosité (chorion)"),(10,89,"Cryptes de Lieberkühn"),(42,97,"Musculaire muqueuse")]),
 ("grele_colon-015-013","Fond de crypte",[],[(40,48,"Cellule de Paneth")]),
 ("grele_colon-017-016","Paroi de l'iléon",[],[(50,20,"Musculeuse"),(55,48,"Plaque de Peyer (nodules lymphoïdes)"),(55,86,"Villosités"),(12,56,"Sous-muqueuse")]),
 ("grele_colon-019-019","Paroi du duodénum",[],[(25,25,"Glandes de Brunner (sous-muqueuse)"),(64,40,"Villosités"),(20,85,"Musculeuse")]),
 ("grele_colon-022-023","Paroi du côlon",[],[(50,12,"Glandes de Lieberkühn"),(50,50,"Nodule lymphoïde"),(30,37,"Musculaire muqueuse"),(60,90,"Musculeuse"),(78,52,"Sous-muqueuse")]),
 ("grele_colon-025-027","Jonction ano-rectale",[(0,11,21,33),(25,11,31,19),(37,5,42,12),(72,21,79,30),(79,21,100,42)],[
   (24,24,"Épithélium pavimenteux stratifié non kératinisé"),(36,47,"Glande de Lieberkühn (muqueuse rectale)"),(40,17,"Jonction")]),
 ("grele_colon-026-029","Canal anal",[(46,32,72,44),(76,39,94,48),(52,54,78,62)],[
   (37,82,"Plexus veineux hémorroïdal"),(85,65,"Épithélium pavimenteux stratifié"),(57,72,"Tissu conjonctif")]),
 ("foie-008-006","Espace porte",[(52,31,59,37),(66,49,72,56),(88,35,95,42),(29,8,34,15),(86,46,91,53),(29,67,47,78),(18,74,100,100)],[
   (55,48,"Veinule porte"),(68,56,"Artériole hépatique"),(85,22,"Ductule biliaire"),(85,66,"Hépatocytes")]),
 ("foie-009-008","Lobule hépatique",[(40,44,47,52),(62,11,78,19),(8,23,28,31)],[(56,45,"Veine centrolobulaire"),(77,43,"Sinusoïde"),(30,70,"Hépatocyte")]),
 ("foie-007-004","Parenchyme hépatique",[(2,5,21,13),(74,61,88,69)],[(67,44,"Sinusoïde"),(40,16,"Travée d'hépatocytes")]),
 ("foie-020-021","Cellules bordantes des sinusoïdes",[(8,26,12,33),(45,12,49,19),(29,45,35,51),(0,86,20,100),(49,56,100,85)],[
   (12,37,"Cellule de Kupffer (particules phagocytées)"),(25,49,"Cellule endothéliale"),(73,38,"Cellule de Kupffer")]),
 ("foie-025-028","Canal biliaire intrahépatique",[(16,46,25,52),(27,8,35,13),(42,88,48,96),(48,24,100,47)],[(26,45,"Lumière (bile)"),(30,64,"Épithélium simple cylindrique"),(20,86,"Stroma conjonctif dense")]),
 ("glandes-006-002","Glande parotide",[(21,14,28,21),(65,21,73,29),(15,54,22,62),(60,61,67,69),(22,67,29,75),(34,78,41,85),(83,81,90,89)],[
   (62,64,"Canal interlobulaire"),(45,15,"Acini séreux"),(12,55,"Veine"),(25,21,"Adipocyte"),(37,86,"Tissu conjonctif")]),
 ("glandes-006-003","Glande parotide, fort grossissement",[(25,10,32,17),(55,9,63,16),(63,37,71,44),(42,57,50,64)],[
   (22,43,"Canal strié"),(57,21,"Acinus séreux"),(66,51,"Tissu conjonctif")]),
 ("glandes-008-005","Glande sous-maxillaire",[(41,21,49,29),(72,25,80,33),(40,46,48,54),(58,49,65,57),(67,53,75,60)],[
   (40,40,"Acinus muqueux"),(30,24,"Croissant séreux (de Giannuzzi)"),(69,43,"Cellule myoépithéliale")]),
 ("glandes-009-007","Glande sublinguale : canaux intralobulaires",[(4,4,11,11),(4,55,11,63),(83,7,90,14),(52,24,61,32),(72,26,93,34)],[
   (80,55,"Canal strié"),(40,46,"Canal intercalaire")]),
 ("glandes-015-013","Vésicule biliaire",[(0,0,12,6),(41,1,67,8),(47,44,74,50),(18,69,40,75),(34,92,76,99)],[
   (38,20,"Pli de la muqueuse"),(63,40,"Chorion (lamina propria)"),(60,66,"Musculeuse"),(50,95,"Tissu conjonctif dense")]),
 ("glandes-020-017-B","Pancréas",[(0,30,36,40),(69,32,85,42),(13,77,45,95)],[(18,50,"Îlot de Langerhans (pancréas endocrine)"),(88,55,"Acini séreux (pancréas exocrine)"),(78,74,"Canal intralobulaire")]),
]
out=[{'id':i,'title':t,'masks':[list(m) for m in M],'pts':[{'x':x,'y':y,'a':a} for x,y,a in pts]} for i,t,M,pts in P]
json.dump(out,open('points.json','w'),ensure_ascii=False)
print(len(out),sum(len(o['pts']) for o in out))
