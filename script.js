/* ================== DADOS (15 questões) ================== */
const questions = [
    {q:"O que significa HTML?", options:["HyperText Markup Language","HighText Machine Language","Hyperlink Text Model","Home Tool Markup Language"], answer:0},
    {q:"Qual tag cria um link?", options:["<link>","<a>","<href>","<url>"], answer:1},
    {q:"Qual atributo fornece texto alternativo em imagens?", options:["title","src","aria","alt"], answer:3},
    {q:"Qual tag representa ênfase forte (importância)?", options:["<b>","<em>","<strong>","<i>"], answer:2},
    {q:"Para listas numeradas usa-se:", options:["<ul>","<ol>","<dl>","<list>"], answer:1},
    {q:"Qual propriedade CSS controla o espaçamento entre linhas?", options:["letter-spacing","word-spacing","line-height","text-indent"], answer:2},
    {q:"Para selecionar um elemento com id='menu' no CSS:", options:["menu",".menu","#menu","*menu"], answer:2},
    {q:"Qual método retorna uma NodeList com todos que batem no seletor?", options:["document.getElementById","document.querySelector","document.getElementsByName","document.querySelectorAll"], answer:3},
    {q:"No box model, espaço interno ao redor do conteúdo é o:", options:["margin","padding","border","outline"], answer:1},
    {q:"Qual instrução cria uma constante em JavaScript?", options:["let","var","const","static"], answer:2},
    {q:"Operador de igualdade estrita em JavaScript:", options:["==","===","=","!=="], answer:1},
    {q:"Como evitar o envio padrão de um formulário?", options:["event.stopPropagation()","return false","event.preventDefault()","location.reload()"], answer:2},
    {q:"Para criar um contêiner flexível utiliza-se:", options:["position: absolute","display: flex","float: left","grid-template"], answer:1},
    {q:"Como centralizar horizontalmente um bloco com largura fixa?", options:["text-align:center","margin: 0 auto","justify-content:center","left:50%"], answer:1},
    {q:"Qual atributo em <script> adia a execução até o final do parse?", options:["async","type","defer","module"], answer:2},
  ];
  
  /* ================== ESTADO ================== */
  let idx = 0;
  let selected = null;
  let score = 0;
  let username = "";
  let chartInstance = null;
  let backLocked = false; // após responder a primeira, bloquear "Voltar"
  
  /* ================== ELEMENTOS ================== */
  const startScreen = document.getElementById('screen-start');
  const quizScreen  = document.getElementById('screen-quiz');
  const resultScreen= document.getElementById('screen-result');
  
  const nameInput = document.getElementById('username');
  const nameError = document.getElementById('nameError');
  
  const btnStart = document.getElementById('btnStart');
  const btnNext  = document.getElementById('btnNext');
  const btnBack  = document.getElementById('btnBack');
  const btnRetry = document.getElementById('btnRetry');
  
  const questionEl = document.getElementById('questionText');
  const optionsEl  = document.getElementById('options');
  const counterEl  = document.getElementById('counter');
  const barFill    = document.getElementById('barFill');
  const scoreMini  = document.getElementById('scoreMini');
  
  const ownerLine    = document.getElementById('ownerLine');
  const kpiHits      = document.getElementById('kpiHits');
  const kpiMiss      = document.getElementById('kpiMiss');
  const kpiPct       = document.getElementById('kpiPct');
  const performanceMsg = document.getElementById('performanceMsg');
  const chartCanvas  = document.getElementById('chart');
  
  /* ================== FUNÇÕES DE TELA ================== */
  function show(screen){
    [startScreen, quizScreen, resultScreen].forEach(s => s.classList.add('hidden'));
    screen.classList.remove('hidden');
  }
  
  function renderQuestion(){
    const total = questions.length;
    const q = questions[idx];
  
    counterEl.textContent = `Pergunta ${idx+1} de ${total}`;
    scoreMini.textContent = `${score} acertos`;
    barFill.style.right = `${100 - (idx/total*100)}%`;
  
    questionEl.textContent = q.q; // <- usar questionEl (corrigido)
  
    optionsEl.innerHTML = '';
    q.options.forEach((text, i) => {
      const div = document.createElement('div');
      div.className = 'option';
      div.tabIndex = 0;
      div.textContent = text; // textContent evita interpretar <a>, <link> etc.
      div.addEventListener('click', () => selectOption(i));
      div.addEventListener('keydown', e => {
        if(e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectOption(i); }
      });
      optionsEl.appendChild(div);
    });
  
    selected = null;
    btnNext.disabled = true;
    btnBack.disabled = backLocked || idx === 0;
    btnNext.textContent = (idx === total - 1) ? 'Finalizar' : 'Próxima';
  }
  
  function selectOption(i){
    [...optionsEl.children].forEach((el, k) => {
      el.classList.toggle('selected', k === i);
      el.classList.remove('correct','wrong');
    });
    selected = i;
    btnNext.disabled = false;
  }
  
  /* ================== FLUXO ================== */
  btnStart.addEventListener('click', () => {
    const name = nameInput.value.trim();
    if(!name){
      nameError.style.display = 'block';
      nameInput.focus();
      return;
    }
    nameError.style.display = 'none';
  
    username = name;
    idx = 0; score = 0; backLocked = false;
    show(quizScreen);
    renderQuestion();
  });
  
  btnNext.addEventListener('click', () => {
    if(selected === null) return;
  
    if(selected === questions[idx].answer) score++;
  
    // a partir daqui, bloquear "Voltar"
    backLocked = true;
  
    // avança ou finaliza
    if(idx === questions.length - 1){
      showResults();
    } else {
      idx++;
      renderQuestion();
      window.scrollTo({top:0, behavior:'smooth'});
    }
  });
  
  btnBack.addEventListener('click', () => {
    if(idx === 0) return;
    idx--;
    renderQuestion();
    window.scrollTo({top:0, behavior:'smooth'});
  });
  
  btnRetry.addEventListener('click', () => {
    if(chartInstance){ chartInstance.destroy(); chartInstance = null; }
    nameInput.focus();
    show(startScreen);
  });
  
  /* ================== RESULTADOS ================== */
  function showResults(){
    const total = questions.length;
    const hits = score;
    const miss = total - hits;
    const pct  = Math.round((hits / total) * 100);
  
    ownerLine.textContent = `Resultado de: ${username}`;
    kpiHits.textContent = hits;
    kpiMiss.textContent = miss;
    kpiPct.textContent = `${pct}%`;
  
    let msg = "";
    if(pct >= 80) msg = "Excelente!";
    else if(pct >= 50) msg = "Bom desempenho";
    else msg = "Precisa melhorar";
    performanceMsg.textContent = msg;
  
    if(chartInstance){ chartInstance.destroy(); }
    chartInstance = new Chart(chartCanvas, {
      type: 'pie',
      data: {
        labels: ['Acertos','Erros'],
        datasets: [{ data: [hits, miss], backgroundColor: ['#2e9142','#c0392b'] }]
      },
      options: {
        plugins: {
          legend: { position: 'bottom' },
          tooltip: { callbacks: {
            label: (ctx) => {
              const v = ctx.parsed;
              const p = total ? Math.round((v/total)*100) : 0;
              return `${ctx.label}: ${v} (${p}%)`;
            }}}
        }
      }
    });
  
    show(resultScreen);
  }