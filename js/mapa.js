// ======================================================
// WEBGIS DA MARISCAGEM
// Autor: Edelson Leitão Maciel
// Universidade Estadual do Maranhão - UEMA
// Versão 2.1
// ======================================================

// ========================================
// CRIA O MAPA
// ========================================

const map = L.map("map").setView([-2.53, -44.30], 9);

// ========================================
// MAPAS-BASE
// ========================================

// OpenStreetMap
const osm = L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 19
    }
);

// Imagem de satélite ESRI
const esriSatelite = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
        attribution:
            "Tiles &copy; Esri, Maxar, Earthstar Geographics e colaboradores",
        maxZoom: 19
    }
);

// Mapa-base inicial
osm.addTo(map);

// Lista dos mapas-base
const mapasBase = {
    "OpenStreetMap": osm,
    "Satélite ESRI": esriSatelite
};

// Controle para alternar os mapas-base
L.control.layers(
    mapasBase,
    null,
    {
        position: "topright",
        collapsed: true
    }
).addTo(map);

// ========================================
// VARIÁVEIS DAS CAMADAS
// ========================================

let municipios;
let marisqueiras;
let sindicatos;
let tendas;
let portos;

let locaisMariscagem;
let locaisCapacitacao;
let lojaPesca;

let fluxoPaco;

let circuitoMarisco;
let circuitoProdutivo00;
let circuitoProdutivo01;
let circuitoSuperior;
let circuitoForaRaposa;

let tecnicas;
let escoamento;

// ========================================
// ESTILOS CARTOGRÁFICOS
// ========================================

const estilos = {

    municipios: {
        color: "#444444",
        weight: 1.5,
        fillColor: "#d9d9d9",
        fillOpacity: 0.40
    },

    fluxo: {
        color: "#0066ff",
        weight: 3
    },

    escoamento: {
        color: "#009933",
        weight: 3,
        dashArray: "8 6"
    }

};


// ========================================
// ÍCONES PERSONALIZADOS
// ========================================

const iconeMarisqueira = L.icon({

    iconUrl: "imagens/icones/marisqueira.svg",

    iconSize: [32, 32],

    iconAnchor: [16, 32],

    popupAnchor: [0, -30]

});
// Ícone dos Sindicatos

const iconeSindicato = L.icon({

    iconUrl: "imagens/icones/sindicatos.svg",

    iconSize: [32, 32],

    iconAnchor: [16, 32],

    popupAnchor: [0, -30]

});
// Ícone das Tendas

const iconeTenda = L.icon({

    iconUrl: "imagens/icones/tenda.svg",

    iconSize: [32, 32],

    iconAnchor: [16, 32],

    popupAnchor: [0, -30]

});
// Ícone dos Portos

const iconePorto = L.icon({

    iconUrl: "imagens/icones/porto.svg",

    iconSize: [32, 32],

    iconAnchor: [16, 32],

    popupAnchor: [0, -30]

});
// Ícone dos Locais de Mariscagem

const iconeLocalMariscagem = L.icon({

    iconUrl: "imagens/icones/local_mariscagem.svg",

    iconSize: [32, 32],

    iconAnchor: [16, 32],

    popupAnchor: [0, -30]

});
// Ícone dos Locais de Capacitação

const iconeLocalCapacitacao = L.icon({

    iconUrl: "imagens/icones/local_capacitacao.svg",

    iconSize: [32, 32],

    iconAnchor: [16, 32],

    popupAnchor: [0, -30]

});
// Ícone da Loja de Pesca

const iconeLojaPesca = L.icon({

    iconUrl: "imagens/icones/loja_pesca.svg",

    iconSize: [32, 32],

    iconAnchor: [16, 32],

    popupAnchor: [0, -30]

});
// Ícone das Técnicas

const iconeTecnicas = L.icon({

    iconUrl: "imagens/icones/tecnicas.svg",

    iconSize: [32, 32],

    iconAnchor: [16, 32],

    popupAnchor: [0, -30]

});
// Ícone do Circuito do Marisco

const iconeCircuitoMarisco = L.icon({

    iconUrl: "imagens/icones/circuito_do_marisco.svg",

    iconSize: [32, 32],

    iconAnchor: [16, 32],

    popupAnchor: [0, -30]

});

// Ícone do Circuito Superior

const iconeCircuitoSuperior = L.icon({

    iconUrl: "imagens/icones/circuito_superior.svg",

    iconSize: [32, 32],

    iconAnchor: [16, 32],

    popupAnchor: [0, -30]

});
// ========================================
// FUNÇÃO PARA CRIAR POP-UPS
// ========================================

function criarConteudoPopup(feature) {

    const propriedades = feature.properties;

    if (!propriedades) {
        return "<strong>Sem informações disponíveis</strong>";
    }

    let conteudo = '<div class="popup-conteudo">';

    Object.keys(propriedades).forEach(function(campo) {

        const valor = propriedades[campo];

        if (
            valor !== null &&
            valor !== undefined &&
            valor !== ""
        ) {

            const nomeCampo = campo
                .replace(/_/g, " ")
                .replace(/\b\w/g, function(letra) {
                    return letra.toUpperCase();
                });

            conteudo +=
                "<strong>" + nomeCampo + ":</strong> " +
                valor +
                "<br>";

        }

    });

    conteudo += "</div>";

    return conteudo;

}
// ========================================
// FUNÇÃO PARA CARREGAR GEOJSON
// ========================================

function carregarGeoJSON(nomeArquivo, opcoes, callback) {

    fetch("data/" + nomeArquivo)

        .then(function(response) {

            if (!response.ok) {
                throw new Error("Erro ao carregar " + nomeArquivo);
            }

            return response.json();

        })

        .then(function(data) {

            const opcoesComPopup = Object.assign({}, opcoes, {

    onEachFeature: function(feature, layer) {

        layer.bindPopup(
            criarConteudoPopup(feature)
        );

    }

});

const camada = L.geoJSON(data, opcoesComPopup);

            if (callback) {
                callback(camada);
            }

        })

        .catch(function(erro) {

            console.error(erro);

        });

}
// ========================================
// MUNICÍPIOS
// ========================================

carregarGeoJSON(
    "municipios.geojson",
    {
        style: estilos.municipios
    },
    function(camada){

        municipios = camada;
        municipios.addTo(map);

        map.fitBounds(municipios.getBounds());

    }
);

// ========================================
// MARISQUEIRAS
// ========================================

carregarGeoJSON(
    "marisqueiras.geojson",
    {
        pointToLayer: function(feature, latlng) {

            return L.marker(latlng, {
                icon: iconeMarisqueira
            });

        }
    },
    function(camada) {

        marisqueiras = camada;
        marisqueiras.addTo(map);

    }
);

// ========================================
// SINDICATOS
// ========================================

carregarGeoJSON(
    "sindicatos.geojson",
    {
        pointToLayer: function(feature, latlng) {

            return L.marker(latlng, {
                icon: iconeSindicato
            });

        }
    },
    function(camada) {

        sindicatos = camada;
        sindicatos.addTo(map);

    }
);

// ========================================
// TENDAS
// ========================================

carregarGeoJSON(
    "tendas.geojson",
    {
        pointToLayer: function(feature, latlng) {

            return L.marker(latlng, {
                icon: iconeTenda
            });

        }
    },
    function(camada) {

        tendas = camada;
        tendas.addTo(map);

    }
);

// ========================================
// PORTOS
// ========================================

carregarGeoJSON(
    "portos.geojson",
    {
        pointToLayer: function(feature, latlng) {

            return L.marker(latlng, {
                icon: iconePorto
            });

        }
    },
    function(camada) {

        portos = camada;
        portos.addTo(map);

    }
);
// ========================================
// LOCAIS DE MARISCAGEM
// ========================================

carregarGeoJSON(
    "locais_mariscagem.geojson",
    {
        pointToLayer: function(feature, latlng) {

            return L.marker(latlng, {
                icon: iconeLocalMariscagem
            });

        }
    },
    function(camada) {

        locaisMariscagem = camada;
        locaisMariscagem.addTo(map);

    }
);

// ========================================
// LOCAIS DE CAPACITAÇÃO
// ========================================

carregarGeoJSON(
    "locais_capacitacao.geojson",
    {
        pointToLayer: function(feature, latlng) {

            return L.marker(latlng, {
                icon: iconeLocalCapacitacao
            });

        }
    },
    function(camada) {

        locaisCapacitacao = camada;
        locaisCapacitacao.addTo(map);

    }
);

// ========================================
// LOJA DE PESCA
// ========================================

carregarGeoJSON(
    "loja_pesca.geojson",
    {
        pointToLayer: function(feature, latlng) {

            return L.marker(latlng, {
                icon: iconeLojaPesca
            });

        }
    },
    function(camada) {

        lojaPesca = camada;
        lojaPesca.addTo(map);

    }
);
// ========================================
// FLUXO PAÇO
// ========================================

carregarGeoJSON(
    "fluxo_paco.geojson",
    {
        style: estilos.fluxo
    },
    function(camada){

        fluxoPaco = camada;
        fluxoPaco.addTo(map);

    }
);

// ========================================
// CIRCUITO DO MARISCO
// ========================================

carregarGeoJSON(
    "circuito_marisco.geojson",
    {
        pointToLayer: function(feature, latlng) {

            return L.marker(latlng, {
                icon: iconeCircuitoMarisco
            });

        }
    },
    function(camada) {

        circuitoMarisco = camada;
        circuitoMarisco.addTo(map);

    }
);

// ========================================
// CIRCUITO PRODUTIVO 00
// ========================================

carregarGeoJSON(
    "circuito_produtivo_00.geojson",
    {},
    function(camada){

        circuitoProdutivo00 = camada;
        circuitoProdutivo00.addTo(map);

    }
);

// ========================================
// CIRCUITO PRODUTIVO 01
// ========================================

carregarGeoJSON(
    "circuito_produtivo_01.geojson",
    {},
    function(camada){

        circuitoProdutivo01 = camada;
        circuitoProdutivo01.addTo(map);

    }
);

/// ========================================
// CIRCUITO SUPERIOR
// ========================================

carregarGeoJSON(
    "circuito_superior_marisco.geojson",
    {
        pointToLayer: function(feature, latlng) {

            return L.marker(latlng, {
                icon: iconeCircuitoSuperior
            });

        }
    },
    function(camada) {

        circuitoSuperior = camada;
        circuitoSuperior.addTo(map);

    }
);

// ========================================
// CIRCUITO FORA RAPOSA
// ========================================

carregarGeoJSON(
    "circuito_fora_raposa.geojson",
    {},
    function(camada){

        circuitoForaRaposa = camada;
        circuitoForaRaposa.addTo(map);

    }
);
// ========================================
// TÉCNICAS
// ========================================

carregarGeoJSON(
    "tecnicas.geojson",
    {
        pointToLayer: function(feature, latlng) {

            return L.marker(latlng, {
                icon: iconeTecnicas
            });

        }
    },
    function(camada) {

        tecnicas = camada;
        tecnicas.addTo(map);

    }
);

// ========================================
// ESCOAMENTO DA PRODUÇÃO
// ========================================

carregarGeoJSON(
    "escoamento_producao.geojson",
    {
        style: estilos.escoamento
    },
    function(camada){

        escoamento = camada;
        escoamento.addTo(map);

    }
);

// ========================================
// AJUSTA O TAMANHO DO MAPA
// ========================================

window.addEventListener("load", function(){

    setTimeout(function(){

        map.invalidateSize();

    },300);

});
// ========================================
// CONTROLE DE CAMADAS
// ========================================

function controlarCamada(idCheckbox, camada){

    const chk = document.getElementById(idCheckbox);

    if(!chk || !camada) return;

    chk.addEventListener("change", function(){

        if(this.checked){

            map.addLayer(camada);

        }else{

            map.removeLayer(camada);

        }

    });

}
// ========================================
// INICIALIZA CONTROLE DAS CAMADAS
// ========================================

window.addEventListener("load", function(){

    setTimeout(function(){

        controlarCamada("chkMunicipios", municipios);

        controlarCamada("chkMarisqueiras", marisqueiras);

        controlarCamada("chkSindicatos", sindicatos);

        controlarCamada("chkTendas", tendas);

        controlarCamada("chkPortos", portos);

        controlarCamada("chkLocaisMariscagem", locaisMariscagem);

        controlarCamada("chkLocaisCapacitacao", locaisCapacitacao);

        controlarCamada("chkLojaPesca", lojaPesca);

        controlarCamada("chkFluxoPaco", fluxoPaco);

        controlarCamada("chkCircuitoMarisco", circuitoMarisco);

        controlarCamada("chkCircuitoProdutivo00", circuitoProdutivo00);

        controlarCamada("chkCircuitoProdutivo01", circuitoProdutivo01);

        controlarCamada("chkCircuitoSuperior", circuitoSuperior);

        controlarCamada("chkCircuitoForaRaposa", circuitoForaRaposa);

        controlarCamada("chkTecnicas", tecnicas);

        controlarCamada("chkEscoamento", escoamento);

    },1000);

});


// ========================================
// BOTÕES LIGAR E DESLIGAR TODAS
// ========================================

document.getElementById("btnLigarTudo").addEventListener("click", function () {

    const checkboxes = document.querySelectorAll(
        '#painel input[type="checkbox"]'
    );

    checkboxes.forEach(function (checkbox) {

        if (!checkbox.checked) {

            checkbox.checked = true;

            checkbox.dispatchEvent(
                new Event("change", { bubbles: true })
            );

        }

    });

});

document.getElementById("btnDesligarTudo").addEventListener("click", function () {

    const checkboxes = document.querySelectorAll(
        '#painel input[type="checkbox"]'
    );

    checkboxes.forEach(function (checkbox) {

        if (checkbox.checked) {

            checkbox.checked = false;

            checkbox.dispatchEvent(
                new Event("change", { bubbles: true })
            );

        }

    });

});
// ========================================
// LEGENDA CARTOGRÁFICA
// ========================================

const legenda = L.control({
    position: "bottomright"
});

legenda.onAdd = function () {

    const div = L.DomUtil.create("div", "legenda-mapa");

    div.innerHTML = `

    <h4>Legenda</h4>

    <div class="item-legenda">
        <span class="simbolo-poligono municipios-legenda"></span>
        Municípios
    </div>

    <div class="item-legenda">
        <img
            src="imagens/icones/marisqueira.svg"
            class="icone-legenda"
            alt="Marisqueiras"
        >
        Marisqueiras
    </div>

    <div class="item-legenda">
        <img
            src="imagens/icones/sindicatos.svg"
            class="icone-legenda"
            alt="Sindicatos"
        >
        Sindicatos
    </div>

    <div class="item-legenda">
        <img
            src="imagens/icones/tenda.svg"
            class="icone-legenda"
            alt="Tendas"
        >
        Tendas
    </div>

    <div class="item-legenda">
        <img
            src="imagens/icones/porto.svg"
            class="icone-legenda"
            alt="Portos"
        >
        Portos
    </div>

    <div class="item-legenda">
        <img
            src="imagens/icones/local_mariscagem.svg"
            class="icone-legenda"
            alt="Locais de Mariscagem"
        >
        Locais de Mariscagem
    </div>

    <div class="item-legenda">
        <img
            src="imagens/icones/local_capacitacao.svg"
            class="icone-legenda"
            alt="Locais de Capacitação"
        >
        Locais de Capacitação
    </div>

    <div class="item-legenda">
        <img
            src="imagens/icones/loja_pesca.svg"
            class="icone-legenda"
            alt="Loja de Pesca"
        >
        Loja de Pesca
    </div>

    <div class="item-legenda">
        <img
            src="imagens/icones/tecnicas.svg"
            class="icone-legenda"
            alt="Técnicas"
        >
        Técnicas
    </div>

    <div class="item-legenda">
        <img
            src="imagens/icones/circuito_do_marisco.svg"
            class="icone-legenda"
            alt="Circuito do Marisco"
        >
        Circuito do Marisco
    </div>

    <div class="item-legenda">
        <img
            src="imagens/icones/circuito_superior.svg"
            class="icone-legenda"
            alt="Circuito Superior"
        >
        Circuito Superior
    </div>

    <div class="item-legenda">
        <span class="simbolo-linha fluxo-legenda"></span>
        Fluxo Paço
    </div>

    <div class="item-legenda">
        <span class="simbolo-linha circuito-legenda"></span>
        Circuitos Produtivos
    </div>

    <div class="item-legenda">
        <span class="simbolo-linha circuito-superior-legenda"></span>
        Circuito Superior
    </div>

    <div class="item-legenda">
        <span class="simbolo-linha escoamento-legenda"></span>
        Escoamento da Produção
    </div>

`;

    return div;

};

legenda.addTo(map);
// ========================================
// ESCALA GRÁFICA
// ========================================

L.control.scale({
    position: "bottomleft",
    metric: true,
    imperial: false,
    maxWidth: 180
}).addTo(map);
// ========================================
// COORDENADAS DO CURSOR
// ========================================

const controleCoordenadas = L.control({
    position: "bottomleft"
});

controleCoordenadas.onAdd = function () {

    this.div = L.DomUtil.create(
        "div",
        "controle-coordenadas"
    );

    this.div.innerHTML =
        "Latitude: -- | Longitude: --";

    return this.div;

};

controleCoordenadas.update = function (latlng) {

    if (!latlng) {

        this.div.innerHTML =
            "Latitude: -- | Longitude: --";

        return;

    }

    this.div.innerHTML =
        "Latitude: " + latlng.lat.toFixed(6) +
        " | Longitude: " + latlng.lng.toFixed(6);

};

controleCoordenadas.addTo(map);

map.on("mousemove", function (evento) {

    controleCoordenadas.update(evento.latlng);

});

map.on("mouseout", function () {

    controleCoordenadas.update();

});
// ========================================
// RETORNAR À EXTENSÃO TOTAL
// ========================================

function voltarExtensaoTotal() {

    if (
        municipios &&
        typeof municipios.getBounds === "function" &&
        municipios.getBounds().isValid()
    ) {

        map.fitBounds(
            municipios.getBounds(),
            {
                padding: [20, 20]
            }
        );

    } else {

        console.warn(
            "A camada de municípios ainda não está disponível."
        );

    }

}

// Conecta o botão à função
const botaoExtensaoMapa = document.getElementById(
    "btnExtensaoMapa"
);

if (botaoExtensaoMapa) {

    botaoExtensaoMapa.addEventListener(
        "click",
        voltarExtensaoTotal
    );

} else {

    console.error(
        "O botão btnExtensaoMapa não foi encontrado."
    );

}
// ========================================
// BUSCA NO WEBGIS
// ========================================

function removerAcentos(texto) {

    return texto
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

}

function normalizarTexto(texto) {

    return removerAcentos(
        String(texto).toLowerCase().trim()
    );

}

function obterCamadasPesquisaveis() {

    return [
        { nome: "Municípios", camada: municipios },
        { nome: "Marisqueiras", camada: marisqueiras },
        { nome: "Sindicatos", camada: sindicatos },
        { nome: "Tendas", camada: tendas },
        { nome: "Portos", camada: portos },
        { nome: "Locais de Mariscagem", camada: locaisMariscagem },
        { nome: "Locais de Capacitação", camada: locaisCapacitacao },
        { nome: "Loja de Pesca", camada: lojaPesca },
        { nome: "Fluxo Paço", camada: fluxoPaco },
        { nome: "Circuito do Marisco", camada: circuitoMarisco },
        { nome: "Circuito Produtivo 00", camada: circuitoProdutivo00 },
        { nome: "Circuito Produtivo 01", camada: circuitoProdutivo01 },
        { nome: "Circuito Superior", camada: circuitoSuperior },
        { nome: "Circuito Fora Raposa", camada: circuitoForaRaposa },
        { nome: "Técnicas", camada: tecnicas },
        { nome: "Escoamento", camada: escoamento }
    ];

}

function criarTextoResultado(feature, nomeCamada) {

    const propriedades = feature.properties || {};

    const camposPreferenciais = [
        "nome",
        "Nome",
        "municipio",
        "Município",
        "comunidade",
        "Comunidade",
        "local",
        "Local",
        "descricao",
        "Descrição"
    ];

    for (const campo of camposPreferenciais) {

        if (
            propriedades[campo] !== undefined &&
            propriedades[campo] !== null &&
            propriedades[campo] !== ""
        ) {

            return nomeCamada + ": " + propriedades[campo];

        }

    }

    return nomeCamada;

}

function localizarResultado(layer) {

    if (!map.hasLayer(layer)) {
        map.addLayer(layer);
    }

    if (typeof layer.getLatLng === "function") {

        map.setView(layer.getLatLng(), 16);

    } else if (
        typeof layer.getBounds === "function" &&
        layer.getBounds().isValid()
    ) {

        map.fitBounds(layer.getBounds(), {
            padding: [30, 30]
        });

    }

    if (typeof layer.openPopup === "function") {
        layer.openPopup();
    }

}

function executarBusca() {

    const campoBusca = document.getElementById("campoBusca");
    const resultadosBusca = document.getElementById("resultadosBusca");

    if (!campoBusca || !resultadosBusca) {
        return;
    }

    const termo = normalizarTexto(campoBusca.value);

    resultadosBusca.innerHTML = "";

    if (termo.length < 2) {

        resultadosBusca.style.display = "block";
        resultadosBusca.innerHTML =
            '<div class="mensagem-busca">Digite pelo menos 2 caracteres.</div>';

        return;

    }

    const resultados = [];

    obterCamadasPesquisaveis().forEach(function(item) {

        if (!item.camada) {
            return;
        }

        item.camada.eachLayer(function(layer) {

            const feature = layer.feature;

            if (!feature || !feature.properties) {
                return;
            }

            const textoPropriedades = normalizarTexto(
                Object.values(feature.properties).join(" ")
            );

            if (textoPropriedades.includes(termo)) {

                resultados.push({
                    texto: criarTextoResultado(feature, item.nome),
                    layer: layer
                });

            }

        });

    });

    resultadosBusca.style.display = "block";

    if (resultados.length === 0) {

        resultadosBusca.innerHTML =
            '<div class="mensagem-busca">Nenhum resultado encontrado.</div>';

        return;

    }

    resultados.slice(0, 50).forEach(function(resultado) {

        const itemResultado = document.createElement("button");

        itemResultado.type = "button";
        itemResultado.className = "item-resultado-busca";
        itemResultado.textContent = resultado.texto;

        itemResultado.addEventListener("click", function() {

            localizarResultado(resultado.layer);

            resultadosBusca.style.display = "none";

        });

        resultadosBusca.appendChild(itemResultado);

    });

}

const botaoBuscar = document.getElementById("btnBuscar");
const campoBusca = document.getElementById("campoBusca");

if (botaoBuscar) {

    botaoBuscar.addEventListener("click", executarBusca);

}

if (campoBusca) {

    campoBusca.addEventListener("keydown", function(evento) {

        if (evento.key === "Enter") {

            evento.preventDefault();
            executarBusca();

        }

    });

}
// ========================================
// IMPRESSÃO DO MAPA
// ========================================

const botaoImprimirMapa = document.getElementById(
    "btnImprimirMapa"
);

if (botaoImprimirMapa) {

    botaoImprimirMapa.addEventListener("click", function () {

        map.closePopup();

        map.invalidateSize();

        setTimeout(function () {

            map.invalidateSize();

            window.print();

        }, 500);

    });

} else {

    console.error(
        "O botão btnImprimirMapa não foi encontrado."
    );

}
// ========================================
// ABRIR E FECHAR O PAINEL NO CELULAR
// ========================================

const botaoAlternarPainel = document.getElementById(
    "btnAlternarPainel"
);

const painelLateral = document.getElementById(
    "painel"
);

if (botaoAlternarPainel && painelLateral) {

    botaoAlternarPainel.addEventListener("click", function () {

        painelLateral.classList.toggle("painel-aberto");

        const painelEstaAberto =
            painelLateral.classList.contains("painel-aberto");

        botaoAlternarPainel.setAttribute(
            "aria-expanded",
            painelEstaAberto
        );

        botaoAlternarPainel.innerHTML =
            painelEstaAberto ? "✕" : "☰";

        setTimeout(function () {

            map.invalidateSize();

        }, 300);

    });

}
// ========================================
// ABRIR E FECHAR A JANELA SOBRE O PROJETO
// ========================================

const btnSobreProjeto = document.getElementById(
    "btnSobreProjeto"
);

const modalSobreProjeto = document.getElementById(
    "modalSobreProjeto"
);

const btnFecharSobre = document.getElementById(
    "btnFecharSobre"
);

function abrirModalSobre() {

    if (!modalSobreProjeto) {
        return;
    }

    modalSobreProjeto.classList.add("modal-aberto");

    modalSobreProjeto.setAttribute(
        "aria-hidden",
        "false"
    );

    document.body.style.overflow = "hidden";

}

function fecharModalSobre() {

    if (!modalSobreProjeto) {
        return;
    }

    // Remove o foco de qualquer elemento dentro da janela
    // antes de aplicar aria-hidden="true"
    if (
        document.activeElement &&
        modalSobreProjeto.contains(document.activeElement)
    ) {
        document.activeElement.blur();
    }

    // Fecha visualmente a janela
    modalSobreProjeto.classList.remove(
        "modal-aberto"
    );

    // Informa aos recursos de acessibilidade
    // que a janela está fechada
    modalSobreProjeto.setAttribute(
        "aria-hidden",
        "true"
    );

    // Restaura a rolagem da página
    document.body.style.overflow = "";

    // Devolve o foco ao botão Sobre o Projeto
    if (btnSobreProjeto) {
        btnSobreProjeto.focus();
    }

}

if (btnSobreProjeto) {

    btnSobreProjeto.addEventListener(
        "click",
        abrirModalSobre
    );

}

if (btnFecharSobre) {

    btnFecharSobre.addEventListener(
        "click",
        fecharModalSobre
    );

}

if (modalSobreProjeto) {

    modalSobreProjeto.addEventListener(
        "click",
        function(evento) {

            if (evento.target === modalSobreProjeto) {

                fecharModalSobre();

            }

        }
    );

}

document.addEventListener(
    "keydown",
    function(evento) {

        if (
            evento.key === "Escape" &&
            modalSobreProjeto &&
            modalSobreProjeto.classList.contains(
                "modal-aberto"
            )
        ) {

            fecharModalSobre();

        }

    }
);