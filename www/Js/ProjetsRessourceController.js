// Lancement de l'application quand la page est complètement chargée
window.addEventListener("load", initApp);

function initApp() {

    // Récupération des éléments HTML
    let chargerLesProjets = document.getElementById('btnChargerProjets');
    let supprimer = document.getElementById('btnSupprimer');
    let slctvisibilite = document.getElementById('selectVisibilite');

    // Ajout des événements utilisateur
    chargerLesProjets.addEventListener('click', chargerProjets);
    supprimer.addEventListener('click', supprimerProjets2);

    // Recharge la liste quand on change le filtre
    slctvisibilite.addEventListener("change", chargerProjets);
}


// Supprime toutes les lignes du tableau HTML
function eraseHTMLTab(myHTMLTab) {

    let myBodyTab = myHTMLTab.querySelector("tbody");

    // Récupère toutes les lignes du tableau
    let myRows = myBodyTab.querySelectorAll("tr");

    // Supprime chaque ligne une par une
    for (let i = myRows.length - 1; i >= 0; i--) {
        myRows[i].remove();
    }
}


// Récupère la liste des projets depuis l'API
async function retrieveProjects() {

    const baseUrl = getAPIBaseURL();
    const finalUrl = baseUrl + "/projects";

    // Configuration des headers pour l'API GitLab
    let myHeaders = new Headers();
    myHeaders.append("Accept", "application/json");
    myHeaders.append("PRIVATE-TOKEN", getAccessToken());

    let settings = { method: "GET", headers: myHeaders };

    // Envoi de la requête HTTP
    let response = await fetch(finalUrl, settings);

    // Conversion de la réponse en JSON
    let resultArray = await response.json();

    return resultArray;
}


// Crée une ligne HTML pour un projet
function createTableRow(oneProject) {

    let row = document.createElement("tr");

    // Case à cocher pour sélectionner le projet
    let cell = document.createElement("td");
    let box = document.createElement("input");
    box.type = "checkbox";
    box.id = `chk${oneProject.id}`;
    box.value = oneProject.id;
    cell.appendChild(box);
    row.appendChild(cell);

    // ID du projet
    cell = document.createElement("td");
    cell.textContent = oneProject.id;
    row.appendChild(cell);

    // Nom du projet
    cell = document.createElement("td");
    cell.textContent = oneProject.name;
    row.appendChild(cell);

    // Date de création (on garde seulement YYYY-MM-DD)
    cell = document.createElement("td");
    cell.textContent = oneProject.created_at.substring(0, 10);
    row.appendChild(cell);

    // Visibilité du projet
    cell = document.createElement("td");
    cell.textContent = oneProject.visibility;
    row.appendChild(cell);

    // URL du dépôt Git
    cell = document.createElement("td");
    cell.textContent = oneProject.http_url_to_repo;
    row.appendChild(cell);

    return row;
}


// Remplit le tableau HTML avec les projets
function buildTableRows(projectsArray, htmlTable) {

    // Vide le tableau avant de le remplir
    eraseHTMLTab(htmlTable);

    for (let i = 0; i < projectsArray.length; i++) {

        // Ignore les projets supprimés
        if (projectsArray[i].marked_for_deletion_at == null) {

            let ligne = createTableRow(projectsArray[i]);
            htmlTable.querySelector("tbody").appendChild(ligne);
        }
    }
}


// Fonction principale de récupération et affichage
async function getProjects() {

    let htmlTable = document.querySelector('#tabProjects');

    // Vide le tableau
    eraseHTMLTab(htmlTable);

    // Récupération des projets API
    let projectsArray = await retrieveProjects();

    // Récupération du filtre sélectionné
    let filtre = document.getElementById("selectVisibilite").value;

    let projetsFiltres = [];

    // Application du filtre
    if (filtre !== "") {

        for (let i = 0; i < projectsArray.length; i++) {

            if (projectsArray[i].visibility === filtre) {
                projetsFiltres.push(projectsArray[i]);
            }
        }

    } else {
        // Aucun filtre, on prend tout
        projetsFiltres = projectsArray;
    }

    // Tri du plus récent au plus ancien
    projetsFiltres.sort(function (a, b) {
        return new Date(b.created_at) - new Date(a.created_at);
    });

    // Affichage dans le tableau
    buildTableRows(projetsFiltres, htmlTable);
}


// Chargement des projets
function chargerProjets() {
    getProjects();
}


// Récupère les projets sélectionnés via checkbox
function ischecked() {

    let myHTMLTab = document.getElementById("tabProjects");
    let myRows = myHTMLTab.querySelectorAll("tbody tr");

    let projectsChecked = [];

    for (let i = myRows.length - 1; i >= 0; i--) {

        let checkbox = myRows[i].querySelector("input[type='checkbox']");

        if (checkbox.checked == true) {
            projectsChecked.push(checkbox.value);
        }
    }

    return projectsChecked;
}


// Supprime les projets sélectionnés
async function supprimerProjets2() {

    const baseUrl = getAPIBaseURL();
    let myProjects = ischecked();

    let myHeaders = new Headers();
    myHeaders.append("PRIVATE-TOKEN", getAccessToken());

    // Suppression projet par projet
    for (let id of myProjects) {

        const finalUrl = baseUrl + "/projects/" + id;

        let settings = { method: "DELETE", headers: myHeaders };

        let response = await fetch(finalUrl, settings);

        console.log("Suppression projet " + id + " : " + response.status);
    }

    // Recharge la liste après suppression
    getProjects();
}


// Change la visibilité des projets sélectionnés
async function visibilite() {

    let myRows = document.querySelectorAll("#tabProjects tbody tr");
    let nouvelleVisibilite = document.getElementById('selectVisibilite').value;

    for (let i = myRows.length - 1; i >= 0; i--) {

        let checkbox = myRows[i].querySelector("input[type='checkbox']");

        if (checkbox.checked) {

            let id = checkbox.value;

            await changeVisibilite(id, nouvelleVisibilite);
        }
    }

    getProjects();
}

// Appel API pour modifier la visibilité d’un projet
async function changeVisibilite(id, nouvelleVisibilite) {

    const baseUrl = getAPIBaseURL();
    const finalUrl = baseUrl + "/projects/" + id;

    let myHeaders = new Headers();
    myHeaders.append("Accept", "application/json");
    myHeaders.append("Content-type", "application/json");
    myHeaders.append("PRIVATE-TOKEN", getAccessToken());

    let data = {
        visibility: nouvelleVisibilite
    };

    let settings = {
        method: "PUT",
        headers: myHeaders,
        body: JSON.stringify(data)
    };

    let response = await fetch(finalUrl, settings);

    let resultArray = await response.json();

    console.log("Modification projet " + id + " : " + response.status);

    return resultArray;
}