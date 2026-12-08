const form = document.getElementById("form-inscricao");
const sucesso = document.getElementById("sucesso");

const campos = {
  nome: document.getElementById("nome"),
  nascimento: document.getElementById("nascimento"),
  cpf: document.getElementById("cpf"),
  sexo: document.getElementById("sexo"),
  email: document.getElementById("email"),
  telefone: document.getElementById("telefone"),
  termos: document.getElementById("termos"),
};


const soNumeros = (valor) => valor.replace(/\D/g, "");

function mascaraData(valor) {
  const n = soNumeros(valor).slice(0, 8);
  if (n.length > 4) return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}`;
  if (n.length > 2) return `${n.slice(0, 2)}/${n.slice(2)}`;
  return n;
}

function mascaraCpf(valor) {
  const n = soNumeros(valor).slice(0, 11);
  if (n.length > 9) return `${n.slice(0, 3)}.${n.slice(3, 6)}.${n.slice(6, 9)}-${n.slice(9)}`;
  if (n.length > 6) return `${n.slice(0, 3)}.${n.slice(3, 6)}.${n.slice(6)}`;
  if (n.length > 3) return `${n.slice(0, 3)}.${n.slice(3)}`;
  return n;
}

function mascaraTelefone(valor) {
  const n = soNumeros(valor).slice(0, 11);
  if (n.length > 10) return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  if (n.length > 6) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  if (n.length > 2) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
  if (n.length > 0) return `(${n}`;
  return n;
}

campos.nascimento.addEventListener("input", () => (campos.nascimento.value = mascaraData(campos.nascimento.value)));
campos.cpf.addEventListener("input", () => (campos.cpf.value = mascaraCpf(campos.cpf.value)));
campos.telefone.addEventListener("input", () => (campos.telefone.value = mascaraTelefone(campos.telefone.value)));


function validarNome(valor) {
  const partes = valor.trim().split(/\s+/).filter(Boolean);
  if (!valor.trim()) return "Informe seu nome completo";
  if (partes.length < 2 || partes.some((p) => p.length < 2)) return "Digite nome e sobrenome";
  if (/[0-9]/.test(valor)) return "O nome não pode ter números";
  return "";
}

function validarNascimento(valor) {
  if (!valor) return "Informe sua data de nascimento";
  const m = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return "Use o formato DD/MM/AAAA";
  const [, dia, mes, ano] = m.map(Number);
  const data = new Date(ano, mes - 1, dia);
  const existe = data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
  if (!existe) return "Insira uma data válida";
  if (data > new Date()) return "A data não pode estar no futuro";
  if (ano < 1900) return "Insira uma data válida";
  return "";
}

function validarCpf(valor) {
  const n = soNumeros(valor);
  if (!n) return "Informe seu CPF";
  if (n.length !== 11 || /^(\d)\1{10}$/.test(n)) return "Insira um CPF válido";

  const digito = (base) => {
    let soma = 0;
    for (let i = 0; i < base.length; i++) soma += Number(base[i]) * (base.length + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  const d1 = digito(n.slice(0, 9));
  const d2 = digito(n.slice(0, 10));
  if (d1 !== Number(n[9]) || d2 !== Number(n[10])) return "Insira um CPF válido";
  return "";
}

function validarSexo(valor) {
  return valor ? "" : "Selecione uma opção";
}

function validarEmail(valor) {
  if (!valor.trim()) return "Informe seu e-mail";
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim());
  return ok ? "" : "Insira um e-mail válido";
}

function validarTelefone(valor) {
  const n = soNumeros(valor);
  if (!n) return "Informe seu telefone";
  const ddd = Number(n.slice(0, 2));
  const celularOk = n.length === 11 && n[2] === "9";
  const fixoOk = n.length === 10;
  if (ddd < 11 || !(celularOk || fixoOk)) return "Insira um número de telefone válido";
  return "";
}

function validarTermos(marcado) {
  return marcado ? "" : "Aceite os termos para continuar";
}

const regras = {
  nome: () => validarNome(campos.nome.value),
  nascimento: () => validarNascimento(campos.nascimento.value),
  cpf: () => validarCpf(campos.cpf.value),
  sexo: () => validarSexo(campos.sexo.value),
  email: () => validarEmail(campos.email.value),
  telefone: () => validarTelefone(campos.telefone.value),
  termos: () => validarTermos(campos.termos.checked),
};


function mostrarErro(nome, mensagem) {
  const wrapper = campos[nome].closest(".campo");
  const texto = document.getElementById(`erro-${nome}`);
  wrapper.classList.toggle("erro", Boolean(mensagem));
  texto.textContent = mensagem;
  campos[nome].setAttribute("aria-invalid", mensagem ? "true" : "false");
}

function validarCampo(nome) {
  const mensagem = regras[nome]();
  mostrarErro(nome, mensagem);
  return !mensagem;
}


Object.keys(campos).forEach((nome) => {
  const evento = nome === "sexo" || nome === "termos" ? "change" : "blur";
  campos[nome].addEventListener(evento, () => validarCampo(nome));
  campos[nome].addEventListener("input", () => {
    if (campos[nome].closest(".campo").classList.contains("erro")) validarCampo(nome);
  });
});


form.addEventListener("submit", (evento) => {
  evento.preventDefault();
  sucesso.hidden = true;

  const resultados = Object.keys(campos).map((nome) => validarCampo(nome));
  const primeiroInvalido = Object.keys(campos).find((_, i) => !resultados[i]);

  if (primeiroInvalido) {
    campos[primeiroInvalido].focus();
    return;
  }

  sucesso.hidden = false;
  console.log("Dados válidos:", {
    nome: campos.nome.value.trim(),
    nascimento: campos.nascimento.value,
    cpf: campos.cpf.value,
    sexo: campos.sexo.value,
    email: campos.email.value.trim(),
    telefone: campos.telefone.value,
  });
});


form.addEventListener("reset", () => {
  Object.keys(campos).forEach((nome) => mostrarErro(nome, ""));
  sucesso.hidden = true;
});
