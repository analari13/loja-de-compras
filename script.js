//Para a página inicial//

const slides = document.querySelectorAll('.slide');

if (slides.length > 0) {
    let indice = 0;

    const proximoSlide = () => {
        slides[indice].classList.remove('ativo');
        indice = (indice + 1) % slides.length;
        slides[indice].classList.add('ativo');
    };

    setInterval(proximoSlide, 5000);
}

//=========== Carrinho ===========

const CHAVE_CARRINHO = 'funnytoy-carrinho';

function lerCarrinho() {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || [];
    } catch {
        return [];
    }
}

function salvarCarrinho(carrinho) {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
}

function formatarPreco(valor) {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

//=========== Criar um card a partir de um produto ===========
// Usada nas duas páginas: Produtos e Promoções.
// Se o produto está em promoção, o card ganha a etiqueta de desconto e o preço antigo riscado.

function criarCard(produto) {
    const card = document.createElement('div');
    card.dataset.categoria = produto.categoria; // guardamos a categoria para o filtro

    const imagem = document.createElement('img');
    imagem.src = produto.imagem;
    imagem.alt = produto.nome;

    const titulo = document.createElement('h3');
    titulo.textContent = produto.nome;

    const botao = document.createElement('button');
    botao.className = 'btn-comprar';
    botao.textContent = 'Comprar';

    if (produto.precoPromocao !== null) {
        const desconto = Math.round((1 - produto.precoPromocao / produto.preco) * 100);

        const etiqueta = document.createElement('span');
        etiqueta.className = 'desconto';
        etiqueta.textContent = desconto + '% OFF';

        const precoAntigo = document.createElement('p');
        precoAntigo.className = 'preco-antigo';
        precoAntigo.textContent = formatarPreco(produto.preco);

        const precoNovo = document.createElement('p');
        precoNovo.className = 'preco-novo';
        precoNovo.textContent = formatarPreco(produto.precoPromocao);

        card.classList.add('em-promocao');
        card.append(etiqueta, imagem, titulo, precoAntigo, precoNovo, botao);
    } else {
        const preco = document.createElement('p');
        preco.textContent = formatarPreco(produto.preco);

        card.append(imagem, titulo, preco, botao);
    }

    return card;
}

//=========== Pagina de Produtos ===========
// Cria um card para CADA produto da lista "dados" (está em dados-produtos.js)

const listaProdutos = document.querySelector('#lista-produtos');

if (listaProdutos && typeof dados !== 'undefined') {
    dados.forEach(function (produto) {
        listaProdutos.appendChild(criarCard(produto));
    });
}

//=========== Busca e filtro de categoria ===========

const campoBusca = document.getElementById("campo-busca");
const filtroCategoria = document.getElementById("filtro-categoria");
const semResultado = document.getElementById("sem-resultado");

function filtrarProdutos() {
    const busca = campoBusca.value.toLowerCase();
    const categoria = filtroCategoria.value;

    // Pegamos os cards AGORA, porque eles foram criados pelo JavaScript
    const cards = document.querySelectorAll("#lista-produtos > div");
    let quantosAparecem = 0;

    cards.forEach(function (card) {
        const nome = card.querySelector("h3").textContent.toLowerCase();

        const correspondeBusca = nome.includes(busca);
        const correspondeCategoria =
            categoria === "todos" || card.dataset.categoria === categoria;

        if (correspondeBusca && correspondeCategoria) {
            card.style.display = "block";
            quantosAparecem++;
        } else {
            card.style.display = "none";
        }
    });

    // Mostra "Nenhum brinquedo encontrado" quando o filtro esconde tudo
    if (semResultado) {
        semResultado.hidden = quantosAparecem > 0;
    }
}

if (campoBusca && filtroCategoria) {
    campoBusca.addEventListener("input", filtrarProdutos);
    filtroCategoria.addEventListener("change", filtrarProdutos);
}

//=========== Botão Comprar ===========
document.addEventListener('click', function (evento) {
    const botao = evento.target.closest('.btn-comprar');
    if (!botao) return;

    const card = botao.parentElement;
    const nome = card.querySelector('h3').textContent;
    const imagem = card.querySelector('img').getAttribute('src');

    // Usa o preço da promoção, se houver; senão, o preço normal
    const precoPromocional = card.querySelector('.preco-novo');
    const precoTexto = precoPromocional
        ? precoPromocional.textContent
        : card.querySelector('p').textContent;

    const preco = parseFloat(
        precoTexto.replace('R$', '').replace(/\./g, '').replace(',', '.').trim()
    );

    const carrinho = lerCarrinho();
    const itemExistente = carrinho.find(function (item) {
        return item.nome === nome;
    });

    if (itemExistente) {
        itemExistente.quantidade++;
    } else {
        carrinho.push({ nome: nome, preco: preco, imagem: imagem, quantidade: 1 });
    }

    salvarCarrinho(carrinho);
    mostrarCarrinho();

    botao.textContent = 'Adicionado ✓';
    setTimeout(function () {
        botao.textContent = 'Comprar';
    }, 1500);
});

//=========== Janela do Carrinho ===========

const modalCarrinho = document.getElementById('modal-carrinho');
const listaCarrinho = document.getElementById('lista-carrinho');
const textoVazio = document.getElementById('carrinho-vazio');
const totalCarrinho = document.getElementById('total-carrinho');
const contadorCarrinho = document.getElementById('contador-carrinho');

// Lê o carrinho salvo e desenha cada item dentro da janela
function mostrarCarrinho() {
    // Se a página não tem a janela do carrinho, não faz nada
    if (!modalCarrinho) return;

    const carrinho = lerCarrinho();
    listaCarrinho.innerHTML = '';
    let total = 0;
    let quantidadeTotal = 0;

    carrinho.forEach(function (item, posicao) {
        total += item.preco * item.quantidade;
        quantidadeTotal += item.quantidade;

        const li = document.createElement('li');
        li.innerHTML = `
            <img src="" alt="">
            <div class="info-item">
                <h4></h4>
                <p class="preco-item"></p>
            </div>
            <div class="quantidade">
                <button class="menos" aria-label="Tirar um">−</button>
                <span></span>
                <button class="mais" aria-label="Colocar mais um">+</button>
            </div>
            <button class="remover">Remover</button>
        `;

        // Usamos textContent para colocar os textos (é mais seguro que innerHTML)
        li.querySelector('img').src = item.imagem;
        li.querySelector('img').alt = item.nome;
        li.querySelector('h4').textContent = item.nome;
        li.querySelector('.preco-item').textContent = formatarPreco(item.preco * item.quantidade);
        li.querySelector('.quantidade span').textContent = item.quantidade;

        li.querySelector('.mais').addEventListener('click', function () {
            mudarQuantidade(posicao, 1);
        });
        li.querySelector('.menos').addEventListener('click', function () {
            mudarQuantidade(posicao, -1);
        });
        li.querySelector('.remover').addEventListener('click', function () {
            removerItem(posicao);
        });

        listaCarrinho.appendChild(li);
    });

    totalCarrinho.textContent = formatarPreco(total);
    contadorCarrinho.textContent = quantidadeTotal;
    textoVazio.hidden = carrinho.length > 0;
}

function mudarQuantidade(posicao, mudanca) {
    const carrinho = lerCarrinho();
    carrinho[posicao].quantidade += mudanca;

    if (carrinho[posicao].quantidade <= 0) {
        carrinho.splice(posicao, 1);
    }

    salvarCarrinho(carrinho);
    mostrarCarrinho();
}

function removerItem(posicao) {
    const carrinho = lerCarrinho();
    carrinho.splice(posicao, 1);
    salvarCarrinho(carrinho);
    mostrarCarrinho();
}

if (modalCarrinho) {
    // Clicar em "Carrinho" no menu abre a janela
    document.getElementById('abrir-carrinho').addEventListener('click', function (evento) {
        evento.preventDefault(); // não deixa o link mudar de página
        mostrarCarrinho();
        modalCarrinho.showModal();
    });

    // Botão × fecha
    document.getElementById('fechar-carrinho').addEventListener('click', function () {
        modalCarrinho.close();
    });

    // Clicar no fundo escuro também fecha
    modalCarrinho.addEventListener('click', function (evento) {
        if (evento.target === modalCarrinho) {
            modalCarrinho.close();
        }
    });

    document.getElementById('limpar-carrinho').addEventListener('click', function () {
        salvarCarrinho([]);
        mostrarCarrinho();
    });

    document.getElementById('finalizar-compra').addEventListener('click', function () {
        if (lerCarrinho().length === 0) return;
        listaCarrinho.innerHTML = '<li class="obrigado">Pedido recebido! Obrigado por comprar na FunnyToy.</li>';
        salvarCarrinho([]);
        contadorCarrinho.textContent = 0;
        totalCarrinho.textContent = formatarPreco(0);
    });

    mostrarCarrinho();
}

//=========== Barra de navegação que some e aparece ===========

const cabecalho = document.querySelector('header');
let ultimaPosicao = window.scrollY;

window.addEventListener('scroll', function () {
    const posicaoAtual = window.scrollY;

    if (Math.abs(posicaoAtual - ultimaPosicao) < 5) return;

    if (posicaoAtual > ultimaPosicao && posicaoAtual > cabecalho.offsetHeight) {
        cabecalho.classList.add('escondido');
    } else {
        cabecalho.classList.remove('escondido');
    }

    ultimaPosicao = posicaoAtual;
});

//=========== Promoções ===========
// Mesma função criarCard, mas só para os produtos que têm precoPromocao

const listaPromocoes = document.querySelector('#lista-promocoes');

if (listaPromocoes && typeof dados !== 'undefined') {
    const produtosEmPromocao = dados.filter(function (produto) {
        return produto.precoPromocao !== null;
    });

    produtosEmPromocao.forEach(function (produto) {
        listaPromocoes.appendChild(criarCard(produto));
    });
}
