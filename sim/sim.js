// Pagina do simulador: monta o formulario, carrega o motor do jogo (o mesmo index.wasm do site)
// com o pacote sim.pck e conversa com ele por window.godotSimRun(json).
(function () {
	const H = window.SIM_HEROIS || [];
	const PADRAO = ['hrokan', 'haldren', 'astrid'];
	document.querySelectorAll('select.heroi').forEach(function (sel, i) {
		if (sel.classList.contains('opc')) {
			sel.appendChild(new Option('(nenhum)', ''));
		}
		H.forEach(function (h) { sel.appendChild(new Option(h[1], h[0])); });
		if (!sel.classList.contains('opc')) {
			sel.value = PADRAO[i] || H[0][0];
		}
	});

	const btn = document.getElementById('rodar');
	const prog = document.getElementById('progresso');
	const pronto = setInterval(function () {
		if (typeof window.godotSimRun === 'function') {
			clearInterval(pronto);
			btn.disabled = false;
			btn.textContent = 'Simular';
		}
	}, 300);

	btn.addEventListener('click', function () {
		const codigo = document.getElementById('codigo').value;
		if (codigo.trim() === '') {
			prog.textContent = 'Cole o pacote do herói primeiro.';
			return;
		}
		const val = function (id) { return document.getElementById(id).value; };
		const cfg = {
			codigo: codigo,
			posicao: parseInt(val('posicao'), 10),
			lutas: parseInt(val('lutas'), 10) || 50,
			companheiros: [val('comp1'), val('comp2'), val('comp3')],
			comparar: [val('cmp1'), val('cmp2'), val('cmp3')].filter(function (v) { return v !== ''; }),
			cenarios: Array.from(document.querySelectorAll('#cenarios input:checked')).map(function (c) { return c.value; }),
		};
		document.getElementById('saida').value = '';
		btn.disabled = true;
		btn.textContent = 'Rodando...';
		window.godotSimRun(JSON.stringify(cfg));
		const fim = setInterval(function () {
			if (document.getElementById('saida').value !== '') {
				clearInterval(fim);
				btn.disabled = false;
				btn.textContent = 'Simular de novo';
			}
		}, 500);
	});

	document.getElementById('copiar').addEventListener('click', function () {
		const t = document.getElementById('saida');
		t.select();
		if (navigator.clipboard) {
			navigator.clipboard.writeText(t.value).then(function () { prog.textContent = 'Resultado copiado.'; });
		} else {
			document.execCommand('copy');
		}
	});

	const engine = new Engine(window.SIM_CONFIG);
	engine.startGame({
		onProgress: function (cur, total) {
			if (cur > 0 && total > 0) {
				prog.textContent = 'Carregando o motor do jogo... ' + Math.round(100 * cur / total) + '%';
			}
		},
	}).catch(function (err) {
		prog.textContent = 'Não consegui carregar o simulador: ' + (err && err.message ? err.message : err);
	});
}());
