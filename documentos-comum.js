/* ============================================================
   DOCUMENTOS GEFIT · funções comuns
   - Acesso: só gestor/direção e admin. Entra direto pelo Hub (?uid=) ou com
     o mesmo e-mail e senha do Hub. Só LEITURA na tabela de gestores, no
     mesmo padrão das outras páginas (não altera login nem tabelas).
   - Dados da academia: documentos-dados.js + ajustes salvos no navegador.
   Requer, antes deste arquivo: supabase-js, config.js e documentos-dados.js.
   ============================================================ */
(function () {
  var A = window.DOC_ACADEMIA || {};
  var CH_SESSAO = 'gefit_doc_sessao';
  var CH_DADOS = 'gefit_doc_dados_' + (A.id || 'x');
  var CH_LOGO = 'gefit_doc_logo_' + (A.id || 'x');
  var PERMITIDOS = ['gestor', 'admin'];
  var CAMPOS = ['nomeContrato', 'fantasia', 'razao', 'cnpj', 'endereco', 'cidadeUF', 'telefone', 'comarca'];

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  /* ---------- dados da academia ---------- */
  function docDados() {
    var d = {}, aj = {};
    try { aj = JSON.parse(lsGet(CH_DADOS) || '{}') || {}; } catch (e) { aj = {}; }
    CAMPOS.forEach(function (c) { d[c] = (aj[c] != null && aj[c] !== '') ? aj[c] : (A[c] || ''); });
    d.marca = A.marca || '';
    d.logo = lsGet(CH_LOGO) || A.logo || '';
    d.ajustado = Object.keys(aj).some(function (k) { return aj[k] && aj[k] !== (A[k] || ''); });
    return d;
  }
  function docSalvarDados(obj) {
    var aj = {};
    CAMPOS.forEach(function (c) { var v = (obj[c] || '').trim(); if (v && v !== (A[c] || '')) aj[c] = v; });
    return lsSet(CH_DADOS, JSON.stringify(aj));
  }
  function docSalvarLogo(dataUrl) { return dataUrl ? lsSet(CH_LOGO, dataUrl) : (lsDel(CH_LOGO), true); }
  function docFaltando(d) {
    var n = { razao: 'Razão social', cnpj: 'CNPJ', endereco: 'Endereço', cidadeUF: 'Cidade/UF', comarca: 'Foro (comarca)' };
    return Object.keys(n).filter(function (k) { return !d[k]; }).map(function (k) { return n[k]; });
  }

  /* ---------- acesso ---------- */
  function sb(path) {
    return fetch(SUPABASE_URL + '/rest/v1/' + path, { headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY } })
      .then(function (r) { if (!r.ok) throw new Error('falha'); return r.json(); });
  }
  var SEL = 'select=id,nome,role,academia_id&ativo=eq.true';
  function aceita(u) { return u && PERMITIDOS.indexOf(u.role) >= 0 && (u.role === 'admin' || u.academia_id === A.id); }
  function guarda(u) { try { sessionStorage.setItem(CH_SESSAO, JSON.stringify({ id: u.id, nome: u.nome, role: u.role })); } catch (e) {} return u; }

  function docAcesso() {
    var uid = new URLSearchParams(location.search).get('uid');
    var s = null; try { s = JSON.parse(sessionStorage.getItem(CH_SESSAO) || 'null'); } catch (e) {}
    var id = uid || (s && s.id);
    if (!id) return Promise.resolve(null);
    return sb(A.tabelaGestores + '?id=eq.' + encodeURIComponent(id) + '&' + SEL)
      .then(function (r) { return aceita(r[0]) ? guarda(r[0]) : null; })
      .catch(function () { return null; });
  }
  function docLogin(email, senha) {
    return sb(A.tabelaGestores + '?email=eq.' + encodeURIComponent(email.trim().toLowerCase()) +
      '&senha_hash=eq.' + encodeURIComponent(senha) + '&' + SEL)
      .then(function (r) { return aceita(r[0]) ? guarda(r[0]) : null; });
  }
  function docSair() { try { sessionStorage.removeItem(CH_SESSAO); } catch (e) {} location.href = 'index.html'; }
  function docLink(pagina) { var s = null; try { s = JSON.parse(sessionStorage.getItem(CH_SESSAO) || 'null'); } catch (e) {} return pagina + (s ? (pagina.indexOf('?') < 0 ? '?' : '&') + 'uid=' + encodeURIComponent(s.id) : ''); }

  /* Tela de login própria (mesma senha do Hub). Chama aoEntrar(usuario). */
  function docPortao(aoEntrar) {
    docAcesso().then(function (u) {
      if (u) { document.documentElement.classList.add('doc-ok'); aoEntrar(u); return; }
      var w = document.createElement('div'); w.id = 'doc-login';
      w.innerHTML = '<form class="dl-box"><div class="dl-tag">GEFIT · DOCUMENTOS</div><h2>Área de documentos</h2>' +
        '<p>Acesso da direção da ' + (A.marca || 'academia') + '. Use o mesmo e-mail e senha do Hub.</p>' +
        '<label>E-mail<input type="email" id="dl-email" autocomplete="username" required></label>' +
        '<label>Senha<input type="password" id="dl-senha" autocomplete="current-password" required></label>' +
        '<div class="dl-err" id="dl-err"></div><button type="submit" id="dl-btn">Entrar</button>' +
        '<a href="index.html">Voltar ao Hub</a></form>';
      document.body.appendChild(w);
      w.querySelector('form').onsubmit = function (ev) {
        ev.preventDefault();
        var b = document.getElementById('dl-btn'), er = document.getElementById('dl-err');
        b.disabled = true; b.textContent = 'Verificando...'; er.textContent = '';
        docLogin(document.getElementById('dl-email').value, document.getElementById('dl-senha').value)
          .then(function (u2) {
            if (!u2) { er.textContent = 'E-mail ou senha incorretos, ou acesso restrito à direção.'; b.disabled = false; b.textContent = 'Entrar'; return; }
            w.remove(); document.documentElement.classList.add('doc-ok'); aoEntrar(u2);
          })
          .catch(function () { er.textContent = 'Não foi possível verificar agora. Tente de novo.'; b.disabled = false; b.textContent = 'Entrar'; });
      };
    });
  }

  window.DOC = { dados: docDados, salvarDados: docSalvarDados, salvarLogo: docSalvarLogo, faltando: docFaltando,
    portao: docPortao, sair: docSair, link: docLink, campos: CAMPOS, base: A };
})();
