-- Images du SEPI présentiel 4 d'épidémio (photos des diapos, servies depuis public/annales-epidemio/)
update questions set image_url='/annales-epidemio/sepi4-ex1-tableau.jpg' where source='Épidémio · SEPI présentiel 4' and position=1;
update questions set image_url='/annales-epidemio/sepi4-q4-cas-cancer-sein.jpg' where source='Épidémio · SEPI présentiel 4' and position=4;
update questions set image_url='/annales-epidemio/sepi4-kaplan-meier.jpg' where source='Épidémio · SEPI présentiel 4' and position=6;
update questions set image_url='/annales-epidemio/sepi4-tableau-1.jpg' where source='Épidémio · SEPI présentiel 4' and position in (7,8,9);
update questions set image_url='/annales-epidemio/sepi4-tableau-2.jpg' where source='Épidémio · SEPI présentiel 4' and position=10;
update case_files set image_url='/annales-epidemio/sepi4-survie-nette.jpg' where source='Épidémio · SEPI présentiel 4' and title like '%Survie nette%';
-- Images des SEPI présentiels 1 à 3 d'épidémio (photos des diapos, servies depuis public/annales-epidemio/)
update questions set image_url='/annales-epidemio/sepi1-q5-suivi.jpg' where source='Épidémio · SEPI présentiel 1' and position=5;
update questions set image_url='/annales-epidemio/sepi1-q17-schema.jpg' where source='Épidémio · SEPI présentiel 1' and position=14;
update questions set image_url='/annales-epidemio/sepi1-q20-graisse.jpg' where source='Épidémio · SEPI présentiel 1' and position=17;
update case_files set image_url='/annales-epidemio/sepi1-mortalite-regions.jpg' where source='Épidémio · SEPI présentiel 1' and title like '%deux régions%';
update questions set image_url='/annales-epidemio/sepi2-q1-genre-poumon.jpg' where source='Épidémio · SEPI présentiel 2' and position=5;
update questions set image_url='/annales-epidemio/sepi2-q2-tabac-vessie.jpg' where source='Épidémio · SEPI présentiel 2' and position=6;
update questions set image_url='/annales-epidemio/sepi2-q3-fibrose.jpg' where source='Épidémio · SEPI présentiel 2' and position=7;
update case_files set image_url='/annales-epidemio/sepi2-causalite-resultats.jpg' where source='Épidémio · SEPI présentiel 2' and title like '%pneumonies%';
update questions set image_url='/annales-epidemio/sepi2-non-reponses.jpg' where source='Épidémio · SEPI présentiel 2' and position=19;
update questions set image_url='/annales-epidemio/sepi2-bitume-smr.jpg' where source='Épidémio · SEPI présentiel 2' and position=21;
update questions set image_url='/annales-epidemio/sepi3-qcm5-tableau.jpg' where source='Épidémio · SEPI présentiel 3' and position=5;
update case_files set image_url='/annales-epidemio/sepi3-ex1-stata.jpg' where source='Épidémio · SEPI présentiel 3' and title like '%poids de naissance%';
update case_files set image_url='/annales-epidemio/sepi3-ex2-interphone.jpg' where source='Épidémio · SEPI présentiel 3' and title like '%portable%';
update case_files set image_url='/annales-epidemio/sepi3-ex3-modeles.jpg' where source='Épidémio · SEPI présentiel 3' and title like '%Statut social%';
