-- Images du SEPI présentiel 4 d'épidémio (photos des diapos, servies depuis public/annales-epidemio/)
update questions set image_url='/annales-epidemio/sepi4-ex1-tableau.jpg' where source='Épidémio · SEPI présentiel 4' and position=1;
update questions set image_url='/annales-epidemio/sepi4-q4-cas-cancer-sein.jpg' where source='Épidémio · SEPI présentiel 4' and position=4;
update questions set image_url='/annales-epidemio/sepi4-kaplan-meier.jpg' where source='Épidémio · SEPI présentiel 4' and position=6;
update questions set image_url='/annales-epidemio/sepi4-tableau-1.jpg' where source='Épidémio · SEPI présentiel 4' and position in (7,8,9);
update questions set image_url='/annales-epidemio/sepi4-tableau-2.jpg' where source='Épidémio · SEPI présentiel 4' and position=10;
update case_files set image_url='/annales-epidemio/sepi4-survie-nette.jpg' where source='Épidémio · SEPI présentiel 4' and title like '%Survie nette%';
