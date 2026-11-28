let questoes = JSON.parse(localStorage.getItem("banco_questoes")) || [];

const telaProf = document.getElementById("tela-prof");
const telaAluno = document.getElementById("tela-aluno");
const formPerguntas = document.getElementById("form-perguntas");
const listaProfessor = document.getElementById("lista-professor");
const inputArquivo = document.getElementById("input-arquivo");
const areaQuiz = document.getElementById("area-quiz");
const btnCorrigir = document.getElementById("btn-corrigir");
const divResultado = document.getElementById("resultado");

function atualizarTelaProf() {
  localStorage.setItem("banco_questoes", JSON.stringify(questoes));
  listaProfessor.innerHTML = "";

  questoes.forEach((q, index) => {
    const li = document.createElement("li");
    const textoCerta = q.alternativas[q.corretaIndex];

    li.innerHTML = `
    <strong>${index + 1}.</strong> ${q.enunciado}
    <em>(Certa: ${textoCerta})</em>
    <button type="button" onclick="removerQuestao(${index})">Excluir</button>
    `;
    listaProfessor.appendChild(li);
  });
}

window.removerQuestao = function (index) {
  questoes.splice(index, 1);
  atualizarTelaProf();
};

formPerguntas.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const enunciado = document.getElementById("enunciado").value.trim();
  const alt0 = document.getElementById("alt-0").value.trim();
  const alt1 = document.getElementById("alt-1").value.trim();
  const corretaRadio = document.querySelector('input[name="correta"]:checked');

  const novaQuestao = {
    id: Date.now(),
    enunciado: enunciado,
    alternativas: [alt0, alt1],
    corretaIndex: Number(corretaRadio.value),
  };

  questoes.push(novaQuestao);
  atualizarTelaProf();
  formPerguntas.reset();
});

document.getElementById("btn-exportar").addEventListener("click", () => {
  if (questoes.length === 0) {
    alert("Cadastre pelo menos uma pergunta!");
    return;
  }

  const dadosStr = JSON.stringify(questoes, null, 2);
  const blob = new Blob([dadosStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "questoes.json";
  link.click();

  URL.revokeObjectURL(url);
});

atualizarTelaProf();

let provaCarregada = [];

document.getElementById("btn-modo-prof").addEventListener("click", () => {
  telaProf.style.display = "block";
  telaAluno.style.display = "none";
});

document.getElementById("btn-modo-aluno").addEventListener("click", () => {
  telaProf.style.display = "none";
  telaAluno.style.display = "block";
});

inputArquivo.addEventListener("change", (evento) => {
  const arquivo = evento.target.files[0];
  if (!arquivo) return;

  const leitor = new FileReader();
  leitor.onload = function (e) {
    try {
      provaCarregada = JSON.parse(e.target.result);
      renderizarQuiz();
    } catch (erro) {
      alert("Arquivo inválido! Selecione o .json gerado pelo professor.");
    }
  };
  leitor.readAsText(arquivo);
});

function renderizarQuiz() {
  areaQuiz.innerHTML = "";
  divResultado.innerHTML = "";

  provaCarregada.forEach((q, index) => {
    const bloco = document.createElement("div");
    bloco.className = "questao-aluno";

    let opcoesHTML = "";
    q.alternativas.forEach((alt, altIndex) => {
      opcoesHTML += `
      <label style="display: block;">
        <input type="radio" name="resp-${index}" value="${altIndex}"/>
        ${alt}
      </label>
      `;
    });
    bloco.innerHTML = `
      <p>${index + 1}. ${q.enunciado}</p>
      ${opcoesHTML}
      `;
    areaQuiz.appendChild(bloco);
  });

  btnCorrigir.style.display = "inline-block";
}

btnCorrigir.addEventListener("click", () => {
  let acertos = 0;

  provaCarregada.forEach((q, index) => {
    const marcada = document.querySelector(
      `input[name="resp-${index}"]:checked`,
    );
    const bloco = areaQuiz.children[index];

    if (marcada && Number(marcada.value) === q.corretaIndex) {
      acertos++;
      bloco.style.backgroundColor = "rgba(0, 128, 0, 0.3)";
      bloco.style.borderColor = "rgba(0, 128, 0, 0.2)";
      bloco.style.borderRadius = "20px";
      bloco.style.padding = "clamp(15px, 3vw, 30px)";
      bloco.style.margin = "clamp(10px, 2vw, 20px)";
    } else {
      bloco.style.backgroundColor = "rgba(255, 0, 0, 0.3)";
      bloco.style.borderColor = "rgba(255, 0, 0, 0.2)";
      bloco.style.borderRadius = "20px";
      bloco.style.padding = "clamp(15px, 3vw, 30px)";
      bloco.style.margin = "clamp(10px, 2vw, 20px)";
    }
  });

  divResultado.innerHTML = `<h3>Você acertou ${acertos} de ${provaCarregada.length} questões</h3>`;
});
