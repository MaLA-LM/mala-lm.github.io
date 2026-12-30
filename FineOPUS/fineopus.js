/* Charts and language lookup for the FineOPUS page. No dependencies. */
(function () {
  'use strict';
  var fmt = function (n) { return n.toLocaleString('en-US'); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var NAMES = ['FineOPUS', 'MaLA-Bi', 'NLLB'];

  /* Language pairs by minimum number of sentence pairs (paper, threshold figure) */
  var MIN = [1, 10, 100, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000];
  var SETS = {
    full: { max: 9000, step: 3000, rows: [
      [8471, 8471, 8471, 8462, 8450, 8407, 8308, 8075, 6912, 5247, 3815, 2560, 1807],
      [3178, 3153, 2804, 2525, 2451, 2370, 2137, 1995, 1710, 1444, 1213, 952, 809],
      [2582, 2582, 2582, 2580, 2580, 2573, 2536, 2449, 2215, 1909, 1592, 1289, 1094]] },
    shared: { max: 5000, step: 1000, rows: [
      [4853, 4853, 4853, 4849, 4841, 4821, 4760, 4628, 3994, 3115, 2370, 1656, 1219],
      [2153, 2144, 2089, 2003, 1975, 1952, 1885, 1808, 1592, 1355, 1146, 903, 769],
      [2507, 2507, 2507, 2506, 2506, 2506, 2477, 2397, 2166, 1861, 1547, 1246, 1054]] }
  };

  function thresholdChart() {
    var fig = document.getElementById('fig-threshold');
    var plot = fig.querySelector('.fo-plot');
    var set = 'full', at = -1, W, H = 300, L = 48, R = 14, T = 12, B = 46;
    var x = function (v) { return L + Math.log10(v) / 6 * (W - L - R); };
    var y = function (v) { return T + (1 - v / SETS[set].max) * (H - T - B); };

    function draw() {
      W = Math.max(280, plot.clientWidth);
      var d = SETS[set], s = '';
      for (var v = 0; v <= d.max; v += d.step) {
        s += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>' +
          '<text x="' + (L - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + fmt(v) + '</text>';
      }
      ['1', '10', '100', '1K', '10K', '100K', '1M'].forEach(function (t, i) {
        s += '<text x="' + x(Math.pow(10, i)) + '" y="' + (H - B + 20) + '" text-anchor="middle">' + t + '</text>';
      });
      s += '<text x="' + (L + W - R) / 2 + '" y="' + (H - 4) + '" text-anchor="middle">Minimum sentence pairs (log scale)</text>';
      s += '<g class="hover"></g>';
      d.rows.forEach(function (r, k) {
        s += '<polyline class="line k' + (k + 1) + '" points="' + r.map(function (n, i) { return x(MIN[i]).toFixed(1) + ',' + y(n).toFixed(1); }).join(' ') + '"/>';
      });
      s += '<g class="dots"></g>';
      plot.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" tabindex="0" role="img" aria-label="Line chart. FineOPUS has more language pairs than MaLA-Bi and NLLB at every minimum from 1 to 1 million sentence pairs. Use the arrow keys to read values.">' + s + '</svg><div class="fo-tip" aria-live="polite" hidden></div>';
      var h = '<div class="table-container fo-table"><table class="table"><thead><tr><th scope="col">Minimum</th>' + NAMES.map(function (n) { return '<th scope="col" class="num">' + n + '</th>'; }).join('') + '</tr></thead><tbody>';
      MIN.forEach(function (m, i) { h += '<tr><th scope="row">' + fmt(m) + '</th>' + d.rows.map(function (r) { return '<td class="num">' + fmt(r[i]) + '</td>'; }).join('') + '</tr>'; });
      fig.querySelector('.fo-plot-table').innerHTML = h + '</tbody></table></div>';
      if (at >= 0) show(at);
    }

    function show(i) {
      at = i;
      var tip = plot.querySelector('.fo-tip'), X = x(MIN[i]), d = SETS[set];
      plot.querySelector('.hover').innerHTML = '<line class="cross" x1="' + X + '" x2="' + X + '" y1="' + T + '" y2="' + (H - B) + '"/>';
      plot.querySelector('.dots').innerHTML = d.rows.map(function (r, k) { return '<circle class="dot k' + (k + 1) + '" r="5" cx="' + X + '" cy="' + y(r[i]) + '"/>'; }).join('');
      tip.innerHTML = '<strong>At least ' + fmt(MIN[i]) + '</strong>' + d.rows.map(function (r, k) { return '<div><span class="k' + (k + 1) + '">' + NAMES[k] + '</span>' + fmt(r[i]) + '</div>'; }).join('');
      tip.hidden = false;
      var left = X + 14;
      if (left + tip.offsetWidth > W) left = X - tip.offsetWidth - 14;
      tip.style.left = Math.max(0, left) + 'px';
    }
    function hide() {
      at = -1;
      plot.querySelector('.fo-tip').hidden = true;
      plot.querySelector('.hover').innerHTML = plot.querySelector('.dots').innerHTML = '';
    }

    plot.addEventListener('pointermove', function (e) {
      var px = e.clientX - plot.getBoundingClientRect().left, best = 0;
      MIN.forEach(function (m, i) { if (Math.abs(x(m) - px) < Math.abs(x(MIN[best]) - px)) best = i; });
      if (best !== at) show(best);
    });
    plot.addEventListener('pointerleave', hide);
    plot.addEventListener('focusout', hide);
    plot.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      show(Math.max(0, Math.min(MIN.length - 1, at + (e.key === 'ArrowRight' ? 1 : -1))));
    });
    fig.querySelectorAll('.fo-toggle button').forEach(function (b) {
      b.addEventListener('click', function () {
        set = b.dataset.set; at = -1;
        fig.querySelectorAll('.fo-toggle button').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        draw();
      });
    });
    window.addEventListener('resize', function () { if (plot.clientWidth !== W) draw(); });
    draw();
  }

  /* Class: possible pairs, then pairs in FineOPUS, MaLA-Bi, NLLB */
  function classChart() {
    var rows = [[2275, 51, 211, 277], [11985, 3056, 1195, 1352], [986, 664, 132, 143], [949, 828, 430, 504], [261, 243, 170, 217], [15, 11, 15, 14]];
    document.querySelector('.fo-classes').innerHTML = rows.map(function (r, c) {
      return '<div class="fo-class"><span>Class ' + c + '</span><div>' + NAMES.map(function (n, k) {
        var p = (100 * r[k + 1] / r[0]).toFixed(1);
        return '<div class="fo-class-bar k' + (k + 1) + '" title="' + n + ': ' + fmt(r[k + 1]) + ' of ' + fmt(r[0]) + ' possible pairs"><i style="width:' + p + '%"></i><span><span class="fo-sr">' + n + ' </span>' + p + '%</span></div>';
      }).join('') + '</div></div>';
    }).join('');
  }

  function lookup() {
    var data = window.FINEOPUS_DIRECTIONS;
    var status = document.querySelector('.fo-lookup-status'), out = document.querySelector('.fo-lookup-results');
    var input = document.getElementById('fo-lang');
    if (!data) { status.textContent = 'The direction list did not load. Reload the page to try again.'; return; }
    var names = window.FINEOPUS_NAMES || { languages: {}, scripts: {} };
    var bases = data.tags.map(function (t) { return t.split('_')[0]; });
    var name = data.tags.map(function (t, i) {
      var p = t.split('_'), n = names.languages[p[0]] || p[0];
      var many = bases.indexOf(p[0]) !== bases.lastIndexOf(p[0]);
      return many ? n + ' (' + (names.scripts[p[1]] || p[1]) + ')' : n;
    });
    var fold = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); };
    document.getElementById('fo-langs').innerHTML = data.tags.map(function (t, i) { return '<option value="' + esc(name[i]) + '">' + t + '</option>'; }).join('');

    function render(t) {
      var rows = data.directions.filter(function (d) { return d[0] === t || d[1] === t; }).sort(function (a, b) { return b[2] - a[2]; });
      var total = rows.reduce(function (s, d) { return s + d[2]; }, 0);
      var missing = rows.filter(function (d) { return !d[3]; }).length;
      status.innerHTML = '<strong>' + esc(name[t]) + '</strong> <code>' + data.tags[t] + '</code> has ' + fmt(total) + ' sentence pairs in ' + fmt(rows.length) + (rows.length === 1 ? ' direction.' : ' directions.') +
        (missing ? ' Files for ' + fmt(missing) + ' of them were not on Hugging Face when checked on ' + data.checked + '.' : '');
      out.innerHTML = '<div class="table-container fo-table fo-lookup-scroll" tabindex="0" role="region" aria-label="Directions"><table class="table"><thead><tr><th scope="col">Direction</th><th scope="col" class="num">Sentence pairs</th><th scope="col">Files</th></tr></thead><tbody>' +
        rows.map(function (d) {
          var id = data.tags[d[0]] + '-' + data.tags[d[1]];
          return '<tr><th scope="row">' + esc(name[d[0]]) + ' → ' + esc(name[d[1]]) + '</th><td class="num">' + fmt(d[2]) + '</td><td>' +
            (d[3] ? '<a href="https://huggingface.co/datasets/MaLA-LM/FineOPUS-Filtered-Stage6/tree/main/' + id + '">' + id + '</a>' : '<small>' + id + ' (not uploaded)</small>') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }

    function search() {
      var q = fold(input.value);
      out.innerHTML = ''; status.textContent = '';
      if (!q) return;
      var all = data.tags.map(function (t, i) { return i; });
      var exact = all.filter(function (i) { return fold(name[i]) === q || data.tags[i].toLowerCase() === q || bases[i] === q; });
      var hits = all.filter(function (i) { return exact.indexOf(i) >= 0 || fold(name[i]).indexOf(q) >= 0 || data.tags[i].toLowerCase().indexOf(q) === 0; });
      if (!hits.length) { status.textContent = 'No language in FineOPUS matches that. Try another name or a three-letter ISO 639-3 code.'; return; }
      if (hits.length === 1 || exact.length === 1) {
        var picked = exact.length === 1 ? exact[0] : hits[0];
        render(picked);
        choices(hits.filter(function (i) { return i !== picked; }), 'Also matching: ');
        return;
      }
      status.textContent = hits.length > 12 ? fmt(hits.length) + ' languages match. Keep typing to narrow the list.' : 'Choose one:';
      choices(hits, '');
    }

    function choices(list, label) {
      if (!list.length) return;
      var row = document.createElement('div');
      row.textContent = label;
      list.slice(0, 12).forEach(function (i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'fo-choice'; b.textContent = name[i] + ' · ' + data.tags[i];
        b.addEventListener('click', function () { input.value = data.tags[i]; render(i); input.focus(); });
        row.appendChild(b);
      });
      out.appendChild(row);
    }
    input.addEventListener('input', search);
    if (input.value) search();
  }

  thresholdChart();
  classChart();
  lookup();
})();
