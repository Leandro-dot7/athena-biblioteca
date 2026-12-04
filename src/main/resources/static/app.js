const cadastro = document.querySelector('#cadastro');
const busca = document.querySelector('#busca');
const cadastroMensagem = document.querySelector('#cadastro-mensagem');
const buscaMensagem = document.querySelector('#busca-mensagem');
const resultados = document.querySelector('#resultados');

function mensagem(elemento, texto, erro = false) {
  elemento.textContent = texto;
  elemento.classList.toggle('erro', erro);
}

cadastro.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const dados = new FormData(cadastro);
  const livro = { titulo: dados.get('titulo').trim(), autor: dados.get('autor').trim(), quantidade: Number(dados.get('quantidade')) };
  if (!livro.titulo || !livro.autor || !Number.isInteger(livro.quantidade) || livro.quantidade < 1) {
    mensagem(cadastroMensagem, 'Informe título, autor e quantidade válida.', true);
    return;
  }
  const botao = cadastro.querySelector('button');
  botao.disabled = true;
  const campos = cadastro.querySelectorAll('input');
  campos.forEach(campo => campo.disabled = true);
  mensagem(cadastroMensagem, 'Cadastrando...');
  try {
    const resposta = await fetch('/livros', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(livro) });
    if (!resposta.ok) throw new Error('Não foi possível cadastrar o livro. Confira os dados e tente novamente.');
    cadastro.reset();
    mensagem(cadastroMensagem, 'Livro cadastrado com sucesso.');
  } catch (erro) {
    mensagem(cadastroMensagem, erro.message === 'Failed to fetch' ? 'Não foi possível conectar ao servidor. Verifique a conexão e tente novamente.' : erro.message, true);
  } finally {
    campos.forEach(campo => campo.disabled = false);
    botao.disabled = false;
  }
});

busca.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const termo = document.querySelector('#termo').value.trim();
  resultados.replaceChildren();
  if (!termo) { mensagem(buscaMensagem, 'Informe um título para buscar.', true); return; }
  const botao = busca.querySelector('button');
  botao.disabled = true;
  mensagem(buscaMensagem, 'Buscando...');
  try {
    const resposta = await fetch('/livros?titulo=' + encodeURIComponent(termo));
    if (!resposta.ok) throw new Error('Não foi possível realizar a busca.');
    const livros = await resposta.json();
    mensagem(buscaMensagem, livros.length ? `${livros.length} livro(s) encontrado(s).` : 'Nenhum livro encontrado. Confira a grafia ou tente buscar por parte do título.');
    for (const livro of livros) {
      const item = document.createElement('li');
      const titulo = document.createElement('strong');
      const detalhes = document.createElement('span');
      titulo.textContent = livro.titulo;
      detalhes.textContent = `Autor: ${livro.autor} · Exemplares: ${livro.quantidade}`;
      item.append(titulo, detalhes);
      resultados.append(item);
    }
  } catch (erro) {
    mensagem(buscaMensagem, erro.message === 'Failed to fetch' ? 'Não foi possível conectar ao servidor. Verifique a conexão e tente novamente.' : erro.message, true);
  } finally { botao.disabled = false; }
});
