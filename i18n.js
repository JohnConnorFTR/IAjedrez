(function(){
  const STORAGE_KEY = 'nnt_lang';
  const LANGS = {
    es: 'ES',
    en: 'EN',
    zh: 'ZH',
    ru: 'RU',
    de: 'DE'
  };

  const DICT = {
    es: {
      // Nav & Common
      nav_open_tournament: 'Abrir Torneo →',
      nav_home: '← Inicio',
      nav_guide: 'Guía técnica',
      footer_text: 'Open Source · Desarrollado con cariño por JohnConnor (Facundo Rinaldi) para que todos puedan aprender cómo funcionan las redes neuronales.',
      // Index
      idx_badge: 'Open Source · Laboratorio de IA en el navegador',
      idx_h1: 'Poné a competir dos <span class="brandAccent">Redes Neuronales</span> en ajedrez',
      idx_sub: 'Un entorno interactivo para diseñar arquitecturas neuronales, enfrentarlas desde cero sin conocimiento previo y observar en tiempo real cómo aprenden, entrenan y evolucionan ronda a ronda.',
      idx_cta_start: 'Iniciar experiencia →',
      idx_cta_github: 'Ver en GitHub',
      idx_what_title: '¿Qué podés hacer?',
      idx_c1_t: 'Arquitecturas a medida',
      idx_c1_p: 'Configurá capas ocultas, neuronas, funciones de activación (ReLU, Leaky ReLU, Tanh), inicializadores (He, Xavier) y optimizadores (SGD, Momentum, Adam) para cada competidor.',
      idx_c2_t: 'Entradas del tablero',
      idx_c2_p: 'Elegí qué información recibe cada red: 768 planos obligatorios de piezas más mapas opcionales de movilidad, estado reglamentario y última jugada.',
      idx_c3_t: 'Entrenamiento entre rondas',
      idx_c3_p: 'Al terminar cada partida, las redes entrenan con su replay buffer fuera del reloj oficial, bajo un presupuesto de memoria RAM configurable.',
      idx_c4_t: 'Métricas y gráficos en vivo',
      idx_c4_p: 'Seguí 6 métricas por ronda: puntaje competitivo, puntos de ajedrez, tiempo de entrenamiento, error de entrenamiento, pensamiento medio y validación material.',
      idx_how_title: 'Cómo funciona',
      idx_s1_n: 'Paso 1',
      idx_s1_t: 'Configurá Model A y Model B',
      idx_s1_p: 'Abrí los ajustes de cada red y cambiá una o más variables para comparar qué arquitectura o hiperparámetro rinde mejor.',
      idx_s2_n: 'Paso 2',
      idx_s2_t: 'Iniciá el torneo',
      idx_s2_p: 'Definí rondas y reloj oficial (incluso en decimales para partidas rápidas). Las redes alternan Blancas y Negras en cada ronda.',
      idx_s3_n: 'Paso 3',
      idx_s3_t: 'Analizá el aprendizaje',
      idx_s3_p: 'Observá el tablero en vivo, la tabla de eficiencia y las curvas de error para entender cómo impacta cada decisión técnica.',
      // Torneo
      t_cap_w: 'Blancas comió:',
      t_cap_b: 'Negras comió:',
      t_elapsed: 'Tiempo total del torneo',
      t_start: 'Iniciar torneo',
      t_stop: 'Detener',
      t_phase_ready: 'Listo. Configurá y tocá "Iniciar torneo".',
      t_th_comp: 'Competidor',
      t_th_arch: 'Arquitectura / parámetros',
      t_th_g: 'G',
      t_th_e: 'E',
      t_th_p: 'P',
      t_th_pts: 'Pts',
      t_th_train: 'Entrenamiento',
      t_th_eff: 'Eficiencia',
      t_th_score: 'Puntaje final',
      t_chart_title: 'Rendimiento competitivo por ronda',
      t_chart_label: 'Gráfico',
      t_opt_score: 'Puntaje competitivo acumulado',
      t_opt_chess: 'Puntos oficiales de ajedrez',
      t_opt_train: 'Tiempo de entrenamiento por ronda',
      t_opt_loss: 'Error de entrenamiento por ronda',
      t_opt_think: 'Pensamiento medio por jugada',
      t_opt_val: 'Error de validación material',
      t_chart_info: 'El puntaje competitivo combina rendimiento ajedrecístico y eficiencia de entrenamiento. El resultado de cada partida usa la puntuación oficial: victoria 1, empate 0,5 y derrota 0. El entrenamiento ocurre entre partidas y no consume el reloj oficial.',
      t_global_title: '⚙ Configuración global',
      t_rounds: 'Cantidad de rondas',
      t_clock_min: 'Reloj oficial por jugador (minutos)',
      t_ram: 'Presupuesto estimado de memoria RAM por red (MiB)',
      t_adv: 'Ajustes avanzados',
      t_adv_chess: 'Peso rendimiento ajedrez',
      t_adv_eff: 'Peso eficiencia entrenamiento',
      t_adv_ref: 'Referencia entrenamiento (s/ronda)',
      t_adv_val: 'Posiciones de validación',
      t_ram_hint: 'El mismo límite se aplica por separado a A y B. No se suman ambos presupuestos: cada participante dispone del mismo máximo. La estimación incluye un margen para memoria temporal y replay; el navegador no permite imponer un límite físico estricto por red.',
      t_ram_est_title: 'Estimación por participante',
      t_net_a_title: 'Configurar participante A',
      t_net_b_title: 'Configurar participante B',
      t_net_inputs: 'Entradas neuronales',
      t_net_arch: 'Arquitectura',
      t_net_layers: 'Capas ocultas',
      t_net_funcs: 'Funciones de la red',
      t_net_save: 'Guardar participante',
      t_net_sub: 'Configuración individual de esta red. Para comparar solamente arquitecturas, mantené iguales las entradas y los parámetros de entrenamiento de ambos participantes. Los pesos siempre se inicializan desde cero en cada torneo.',
      t_net_name: 'Nombre del participante',
      t_in_pieces_t: 'Ubicación de piezas · 768 entradas',
      t_in_pieces_d: 'Obligatorio: 12 planos de piezas, 64 casillas cada uno, desde la perspectiva del jugador al que le toca mover.',
      t_in_mob_t: 'Movilidad · 256',
      t_in_mob_d: 'Movimientos disponibles y mapas de movilidad propia y rival.',
      t_in_rule_t: 'Estado de partida · 14',
      t_in_rule_d: 'Jaque, enroques disponibles y captura al paso.',
      t_in_last_t: 'Última jugada · 128',
      t_in_last_d: 'Casilla de origen y destino de la jugada anterior.',
      t_opt_lbl: 'Optimizador',
      t_act_lbl: 'Activación oculta',
      t_init_lbl: 'Inicialización de pesos',
      t_lr_lbl: 'Tasa de aprendizaje',
      t_learn_sec: 'Aprendizaje durante el torneo',
      t_steps_lbl: 'Actualizaciones por partida',
      t_replay_lbl: 'Capacidad de memoria de experiencias',
      t_eps_lbl: 'Exploración epsilon',
      t_mat_lbl: 'Peso de valoración material',
      t_json_sec: 'Configuración completa por JSON',
      t_json_sub: 'Este JSON contiene toda la configuración individual del participante. Podés pegar un diseño generado por una IA, aplicarlo al borrador y guardarlo con «Guardar participante».',
      t_json_apply: 'Aplicar JSON completo',
      t_json_export: 'Generar JSON completo',
      t_json_copy: 'Copiar JSON',
      t_ai_prompt: 'Generar prompt para IA',
      t_layer_n: 'Capa oculta',
      t_remove: 'Quitar',
      t_add_layer: '＋ Agregar capa',
      t_total_inputs: 'Entradas totales',
      t_req_word: 'obligatorias',
      t_opt_word: 'opcionales',
      t_within_budget: 'Dentro del presupuesto.',
      t_over_budget: 'Supera el presupuesto común.',
      t_guide_how: 'Qué hace y cómo afecta',
      t_guide_enable: 'Qué aporta activarlo',
      t_guide_req: 'Por qué es obligatorio',
      t_guide_depth: 'Cómo afectan la profundidad y la anchura',
      t_guide_json: 'Qué contiene el JSON y cómo aplicarlo',
      t_cancel: 'Cancelar',
      t_save_global: 'Guardar configuración',
      t_help_title: 'Guía del Torneo de Redes Neuronales',
      t_help_ok: 'Entendido',
      t_help_body: `<div class="helpSection"><h3>1. ¿De qué trata este proyecto?</h3><p>Es un laboratorio interactivo de inteligencia artificial donde dos redes neuronales (<strong>Model A</strong> y <strong>Model B</strong>) compiten jugando al ajedrez en tu navegador. Ambas empiezan desde cero, con pesos aleatorios y sin libros de aperturas: aprenden exclusivamente de las partidas que juegan entre sí.</p></div><div class="helpSection"><h3>2. ¿Qué ocurre en cada ronda?</h3><ul><li><strong>Partida oficial:</strong> las redes alternan Blancas y Negras en cada ronda usando el reloj oficial configurado.</li><li><strong>Entrenamiento entre rondas:</strong> al terminar la partida, cada red entrena con las posiciones vividas (<em>replay buffer</em>) usando retropropagación. Este entrenamiento <strong>no consume reloj oficial</strong>.</li><li><strong>Validación y métricas:</strong> se mide el error de validación material, el error de entrenamiento, el tiempo medio por jugada y se actualiza el gráfico comparativo.</li></ul></div><div class="helpSection"><h3>3. Cómo configurar y experimentar</h3><ul><li><strong>Configuración global (⚙):</strong> definí rondas, minutos por jugador (admite decimales), presupuesto de RAM y <em>Ajustes avanzados</em>.</li><li><strong>Configuración de A y B (⚙ junto a cada nombre):</strong> elegí entradas, capas ocultas, activación, inicializador, optimizador y tasa de aprendizaje.</li><li><strong>Importar / Exportar JSON:</strong> podés copiar la configuración o generar un prompt para IA.</li></ul></div><div class="helpSection"><h3>4. Cómo leer los resultados</h3><ul><li><strong>Tabla superior:</strong> Ganadas, Empatadas, Perdidas, Puntos, entrenamiento, Eficiencia y Puntaje final.</li><li><strong>Gráfico por ronda:</strong> 6 métricas seleccionables en tiempo real.</li><li><strong>Registro inferior:</strong> detalla jugada a jugada cada ronda y su entrenamiento.</li></ul></div><div class="helpSection"><h3>5. Consejos para aprender</h3><p>Dejá iguales todas las opciones de A y B excepto una (ej. <code>SGD</code> vs <code>Adam</code>) para aislar su efecto a lo largo de 10 o más rondas.</p></div><div class="helpSection"><h3>6. Acerca de</h3><p>Este proyecto es <strong>Open Source</strong> y fue desarrollado con cariño por <strong>JohnConnor (Facundo Rinaldi)</strong>, con el objetivo de que todos puedan aprender cómo funcionan las redes neuronales.</p><div class="helpLinks"><a href="https://github.com/JohnConnorFTR/" target="_blank" rel="noopener noreferrer">GitHub: JohnConnorFTR</a><a href="https://www.linkedin.com/in/facundorinaldi91/" target="_blank" rel="noopener noreferrer">LinkedIn: facundorinaldi91</a><a href="https://www.instagram.com/facundorinaldi91/" target="_blank" rel="noopener noreferrer">Instagram: @facundorinaldi91</a></div></div>`,
      // Dynamic JS strings
      js_rounds_word: 'rondas',
      js_round_word: 'ronda',
      js_min_player: 'min/jugador',
      js_per_net: 'por red',
      js_white: 'Blancas',
      js_black: 'Negras',
      js_turn_of: 'Turno de',
      js_inputs: 'entradas',
      js_waiting_round: 'Esperando la primera ronda completada',
      js_round_completed: 'Ronda completada',
      // Guia
      g_title: 'Guía Técnica Avanzada',
      g_lead: 'Referencia completa sobre cómo funcionan las redes neuronales en este laboratorio, qué hace cada parámetro y cuáles son sus ventajas y desventajas frente a otras configuraciones.',
      g_s1_h: '1. Cómo aprende una red neuronal en este juego',
      g_s2_h: '2. Entradas Neuronales (Representación del Tablero)',
      g_s3_h: '3. Arquitectura: Profundidad vs. Anchura',
      g_s4_h: '4. Funciones de la Red: Ventajas y Desventajas',
      g_s5_h: '5. Configuración Global y Métricas',
      g_body: `<section><h2>1. Cómo aprende una red neuronal en este juego</h2>
      <p>A diferencia de un motor de ajedrez clásico, aquí cada competidor es una <strong>función matemática parametrizada</strong> (Perceptrón Multicapa o MLP) que aprende por experiencia:</p>
      <ol>
        <li><strong>Estado inicial (tabula rasa):</strong> los pesos se generan al azar, sin libros de aperturas ni heurísticas.</li>
        <li><strong>Forward Pass (evaluación):</strong> en su turno, evalúa cada jugada legal y obtiene un valor entre <code>-1</code> y <code>+1</code>.</li>
        <li><strong>Replay Buffer (memoria):</strong> guarda las posiciones visitadas; al terminar la partida, el resultado real sirve como señal de aprendizaje.</li>
        <li><strong>Backpropagation (entrenamiento):</strong> entre rondas (sin gastar reloj oficial), ajusta los pesos en dirección contraria al gradiente para reducir el error.</li>
      </ol>
      <div class="callout"><strong>Clave experimental:</strong> para aislar el efecto de una técnica (ej. <code>Adam</code> vs <code>SGD</code>), mantené idénticas todas las demás opciones de A y B.</div></section>
      <section><h2>2. Entradas Neuronales (Representación del Tablero)</h2>
      <table><thead><tr><th>Grupo</th><th>Entradas</th><th>Qué codifica</th><th>Ventajas / Desventajas</th></tr></thead><tbody>
        <tr><td><strong>Ubicación de piezas</strong> <em>(Obligatorio)</em></td><td><code>768</code></td><td>12 planos binarios de 64 casillas desde quien mueve.</td><td><span class="pro">Ventaja:</span> base espacial mínima.<br><span class="con">Limitación:</span> no indica enroques ni movilidad explícita.</td></tr>
        <tr><td><strong>Movilidad</strong> <em>(Opcional)</em></td><td><code>256</code></td><td>Mapas de casillas atacadas/disponibles propias y rivales.</td><td><span class="pro">Ventaja:</span> detecta actividad y clavadas.<br><span class="con">Desventaja:</span> suma 256 entradas y más parámetros.</td></tr>
        <tr><td><strong>Estado de partida</strong> <em>(Opcional)</em></td><td><code>14</code></td><td>Jaque, enroques y captura al paso.</td><td><span class="pro">Ventaja:</span> costo mínimo (14) con reglas clave.<br><span class="con">Desventaja:</span> impacto menor al inicio.</td></tr>
        <tr><td><strong>Última jugada</strong> <em>(Opcional)</em></td><td><code>128</code></td><td>64 origen + 64 destino de la jugada previa.</td><td><span class="pro">Ventaja:</span> contexto temporal.<br><span class="con">Desventaja:</span> puede añadir ruido en redes chicas.</td></tr>
      </tbody></table></section>
      <section><h2>3. Arquitectura: Profundidad vs. Anchura</h2><ul>
        <li><strong>Anchura:</strong> más neuronas memorizan más patrones, pero el costo crece como N<sub>i-1</sub> × N<sub>i</sub> y puede causar sobreajuste o pérdida por tiempo.</li>
        <li><strong>Profundidad:</strong> más capas abstraen conceptos tácticos, pero aumentan el riesgo de desvanecimiento del gradiente.</li>
        <li><strong>Salida fija:</strong> 1 neurona <code>tanh</code> en <code>[-1, +1]</code>.</li>
      </ul></section>
      <section><h2>4. Funciones de la Red: Ventajas y Desventajas</h2>
      <h3>Optimizadores</h3><table><thead><tr><th>Optimizador</th><th>Ventajas</th><th>Desventajas</th></tr></thead><tbody>
        <tr><td><code>SGD</code></td><td>Mínima RAM, simple y predecible.</td><td>Oscila más y requiere ajustar bien el learning rate.</td></tr>
        <tr><td><code>Momentum</code></td><td>Acelera direcciones consistentes y amortigua ruido.</td><td>Usa 1 buffer extra por peso y puede sobrepasarse.</td></tr>
        <tr><td><code>Adam</code></td><td>Converge rápido y tolera distintas escalas de gradiente.</td><td>Consume el triple de memoria de estado (2 buffers extra).</td></tr>
      </tbody></table>
      <h3>Activación Oculta e Inicialización</h3><ul>
        <li><code>ReLU</code>: rápida, pero puede sufrir neuronas muertas; combinar con <strong>He</strong>.</li>
        <li><code>LeakyReLU</code>: evita neuronas muertas; combinar con <strong>He</strong>.</li>
        <li><code>Tanh</code>: salida en <code>[-1, +1]</code>, se satura en extremos; combinar con <strong>Xavier</strong>.</li>
      </ul></section>
      <section><h2>5. Configuración Global y Métricas</h2><ul>
        <li><strong>Reloj oficial (min):</strong> admite decimales (<code>0.05</code> a <code>600</code>). Al llegar a <code>≤ 10%</code> se marca en rojo.</li>
        <li><strong>Presupuesto de RAM (MiB):</strong> límite preventivo independiente para A y B.</li>
        <li><strong>Ajustes avanzados:</strong> pesos de ajedrez y eficiencia (suman <code>1.0</code>), referencia de entrenamiento y posiciones de validación.</li>
      </ul></section>`
    },
    en: {
      nav_open_tournament: 'Open Tournament →',
      nav_home: '← Home',
      nav_guide: 'Technical Guide',
      footer_text: 'Open Source · Built with care by JohnConnor (Facundo Rinaldi) so everyone can learn how neural networks work.',
      idx_badge: 'Open Source · Browser AI Laboratory',
      idx_h1: 'Make two <span class="brandAccent">Neural Networks</span> compete at chess',
      idx_sub: 'An interactive environment to design neural architectures, pit them against each other from scratch with zero prior knowledge, and watch in real time how they learn, train, and evolve round by round.',
      idx_cta_start: 'Launch experience →',
      idx_cta_github: 'View on GitHub',
      idx_what_title: 'What can you do?',
      idx_c1_t: 'Custom architectures',
      idx_c1_p: 'Configure hidden layers, neurons, activation functions (ReLU, Leaky ReLU, Tanh), initializers (He, Xavier), and optimizers (SGD, Momentum, Adam) for each competitor.',
      idx_c2_t: 'Board inputs',
      idx_c2_p: 'Choose what each network sees: 768 mandatory piece planes plus optional mobility maps, rule state, and last move.',
      idx_c3_t: 'Between-round training',
      idx_c3_p: 'After each game, networks train on their replay buffer outside the official clock, under a configurable RAM budget.',
      idx_c4_t: 'Live metrics & charts',
      idx_c4_p: 'Track 6 metrics per round: competitive score, chess points, training time, training loss, average thinking time, and material validation.',
      idx_how_title: 'How it works',
      idx_s1_n: 'Step 1',
      idx_s1_t: 'Configure Model A & Model B',
      idx_s1_p: 'Open each network settings and change one or more variables to compare which architecture or hyperparameter performs best.',
      idx_s2_n: 'Step 2',
      idx_s2_t: 'Start the tournament',
      idx_s2_p: 'Set rounds and official clock (including decimals for fast games). Networks alternate White and Black each round.',
      idx_s3_n: 'Step 3',
      idx_s3_t: 'Analyze learning',
      idx_s3_p: 'Watch the live board, efficiency table, and error curves to understand how each technical choice impacts performance.',
      t_cap_w: 'White captured:',
      t_cap_b: 'Black captured:',
      t_elapsed: 'Total tournament time',
      t_start: 'Start tournament',
      t_stop: 'Stop',
      t_phase_ready: 'Ready. Configure and click "Start tournament".',
      t_th_comp: 'Competitor',
      t_th_arch: 'Architecture / parameters',
      t_th_g: 'W',
      t_th_e: 'D',
      t_th_p: 'L',
      t_th_pts: 'Pts',
      t_th_train: 'Training',
      t_th_eff: 'Efficiency',
      t_th_score: 'Final score',
      t_chart_title: 'Competitive performance per round',
      t_chart_label: 'Chart',
      t_opt_score: 'Cumulative competitive score',
      t_opt_chess: 'Official chess points',
      t_opt_train: 'Training time per round',
      t_opt_loss: 'Training loss per round',
      t_opt_think: 'Average thinking per move',
      t_opt_val: 'Material validation error',
      t_chart_info: 'Competitive score combines chess performance and training efficiency. Each game uses official scoring: win 1, draw 0.5, loss 0. Training happens between games and does not consume the official clock.',
      t_global_title: '⚙ Global settings',
      t_rounds: 'Number of rounds',
      t_clock_min: 'Official clock per player (minutes)',
      t_ram: 'Estimated RAM budget per network (MiB)',
      t_adv: 'Advanced settings',
      t_adv_chess: 'Chess performance weight',
      t_adv_eff: 'Training efficiency weight',
      t_adv_ref: 'Training reference (s/round)',
      t_adv_val: 'Validation positions',
      t_ram_hint: 'The same limit applies separately to A and B. Budgets are not summed: each competitor gets the same maximum. The estimate includes margin for temporary memory and replay; the browser cannot enforce a strict physical limit per network.',
      t_ram_est_title: 'Estimate per competitor',
      t_net_a_title: 'Configure competitor A',
      t_net_b_title: 'Configure competitor B',
      t_net_inputs: 'Neural inputs',
      t_net_arch: 'Architecture',
      t_net_layers: 'Hidden layers',
      t_net_funcs: 'Network functions',
      t_net_save: 'Save competitor',
      t_net_sub: 'Individual settings for this network. To compare architectures alone, keep inputs and training parameters identical for both competitors. Weights always initialize from scratch in each tournament.',
      t_net_name: 'Competitor name',
      t_in_pieces_t: 'Piece placement · 768 inputs',
      t_in_pieces_d: 'Required: 12 piece planes, 64 squares each, from the perspective of the player to move.',
      t_in_mob_t: 'Mobility · 256',
      t_in_mob_d: 'Available moves and own/opponent mobility maps.',
      t_in_rule_t: 'Game state · 14',
      t_in_rule_d: 'Check, castling rights, and en passant.',
      t_in_last_t: 'Last move · 128',
      t_in_last_d: 'Origin and destination squares of the previous move.',
      t_opt_lbl: 'Optimizer',
      t_act_lbl: 'Hidden activation',
      t_init_lbl: 'Weight initialization',
      t_lr_lbl: 'Learning rate',
      t_learn_sec: 'In-tournament learning',
      t_steps_lbl: 'Updates per game',
      t_replay_lbl: 'Replay buffer capacity',
      t_eps_lbl: 'Epsilon exploration',
      t_mat_lbl: 'Material prior weight',
      t_json_sec: 'Full JSON configuration',
      t_json_sub: 'This JSON contains the full individual competitor configuration. Paste an AI-generated design, apply it to the draft, and save.',
      t_json_apply: 'Apply full JSON',
      t_json_export: 'Generate full JSON',
      t_json_copy: 'Copy JSON',
      t_ai_prompt: 'Generate AI prompt',
      t_layer_n: 'Hidden layer',
      t_remove: 'Remove',
      t_add_layer: '＋ Add layer',
      t_total_inputs: 'Total inputs',
      t_req_word: 'required',
      t_opt_word: 'optional',
      t_within_budget: 'Within budget.',
      t_over_budget: 'Exceeds common budget.',
      t_guide_how: 'What it does and how it affects',
      t_guide_enable: 'What enabling it adds',
      t_guide_req: 'Why it is required',
      t_guide_depth: 'How depth and width affect the network',
      t_guide_json: 'What the JSON contains and how to apply it',
      t_cancel: 'Cancel',
      t_save_global: 'Save settings',
      t_help_title: 'Neural Network Tournament Guide',
      t_help_ok: 'Got it',
      t_help_body: `<div class="helpSection"><h3>1. What is this project?</h3><p>An interactive AI laboratory where two neural networks (<strong>Model A</strong> and <strong>Model B</strong>) compete at chess in your browser. Both start from scratch with random weights and no opening books: they learn solely from playing each other.</p></div><div class="helpSection"><h3>2. What happens in each round?</h3><ul><li><strong>Official game:</strong> networks alternate White and Black using the official clock.</li><li><strong>Between-round training:</strong> after each game, each network trains on its <em>replay buffer</em> via backpropagation without consuming the official clock.</li><li><strong>Validation & metrics:</strong> material validation error, training loss, and average thinking time are recorded and plotted.</li></ul></div><div class="helpSection"><h3>3. How to configure & experiment</h3><ul><li><strong>Global settings (⚙):</strong> set rounds, minutes per player (decimals allowed), RAM budget, and <em>Advanced settings</em>.</li><li><strong>A & B settings (⚙ next to each name):</strong> choose inputs, hidden layers, activation, initializer, optimizer, and learning rate.</li><li><strong>Import / Export JSON:</strong> copy configurations or generate an AI prompt.</li></ul></div><div class="helpSection"><h3>4. Reading the results</h3><ul><li><strong>Top table:</strong> Wins, Draws, Losses, Points, training time, Efficiency, and Final score.</li><li><strong>Per-round chart:</strong> 6 selectable live metrics.</li><li><strong>Bottom log:</strong> detailed round-by-round breakdown.</li></ul></div><div class="helpSection"><h3>5. Learning tips</h3><p>Keep all options identical between A and B except one (e.g. <code>SGD</code> vs <code>Adam</code>) to isolate its effect over 10+ rounds.</p></div><div class="helpSection"><h3>6. About</h3><p>This project is <strong>Open Source</strong> and was built with care by <strong>JohnConnor (Facundo Rinaldi)</strong> so everyone can learn how neural networks work.</p><div class="helpLinks"><a href="https://github.com/JohnConnorFTR/" target="_blank" rel="noopener noreferrer">GitHub: JohnConnorFTR</a><a href="https://www.linkedin.com/in/facundorinaldi91/" target="_blank" rel="noopener noreferrer">LinkedIn: facundorinaldi91</a><a href="https://www.instagram.com/facundorinaldi91/" target="_blank" rel="noopener noreferrer">Instagram: @facundorinaldi91</a></div></div>`,
      js_rounds_word: 'rounds',
      js_round_word: 'round',
      js_min_player: 'min/player',
      js_per_net: 'per net',
      js_white: 'White',
      js_black: 'Black',
      js_turn_of: 'Turn:',
      js_inputs: 'inputs',
      js_waiting_round: 'Waiting for the first completed round',
      js_round_completed: 'Completed round',
      g_title: 'Advanced Technical Guide',
      g_lead: 'Complete reference on how neural networks work in this lab, what each parameter does, and its pros and cons compared to other configurations.',
      g_s1_h: '1. How a neural network learns in this game',
      g_s2_h: '2. Neural Inputs (Board Representation)',
      g_s3_h: '3. Architecture: Depth vs. Width',
      g_s4_h: '4. Network Functions: Pros and Cons',
      g_s5_h: '5. Global Settings and Metrics',
      g_body: `<section><h2>1. How a neural network learns in this game</h2>
      <p>Unlike a classic chess engine, each competitor here is a <strong>parameterized mathematical function</strong> (Multi-Layer Perceptron) that learns from experience:</p>
      <ol>
        <li><strong>Initial state (tabula rasa):</strong> weights are randomized with no opening books or heuristics.</li>
        <li><strong>Forward Pass:</strong> on its turn, it evaluates every legal move and outputs a score in <code>[-1, +1]</code>.</li>
        <li><strong>Replay Buffer:</strong> visited positions are stored; after the game, the actual outcome provides the learning signal.</li>
        <li><strong>Backpropagation:</strong> between rounds (without using official clock), weights are updated opposite to the gradient to reduce error.</li>
      </ol>
      <div class="callout"><strong>Experimental tip:</strong> to isolate one technique (e.g. <code>Adam</code> vs <code>SGD</code>), keep all other options identical between A and B.</div></section>
      <section><h2>2. Neural Inputs (Board Representation)</h2>
      <table><thead><tr><th>Group</th><th>Inputs</th><th>What it encodes</th><th>Pros / Cons</th></tr></thead><tbody>
        <tr><td><strong>Piece placement</strong> <em>(Required)</em></td><td><code>768</code></td><td>12 binary 64-square planes from the side to move.</td><td><span class="pro">Pro:</span> essential spatial base.<br><span class="con">Con:</span> no explicit castling or mobility.</td></tr>
        <tr><td><strong>Mobility</strong> <em>(Optional)</em></td><td><code>256</code></td><td>Attack/legal-move maps for both sides.</td><td><span class="pro">Pro:</span> detects activity & pins.<br><span class="con">Con:</span> adds 256 inputs and more weights.</td></tr>
        <tr><td><strong>Game state</strong> <em>(Optional)</em></td><td><code>14</code></td><td>Check, castling rights, and en passant.</td><td><span class="pro">Pro:</span> tiny cost (14) with key rules.<br><span class="con">Con:</span> minor impact early on.</td></tr>
        <tr><td><strong>Last move</strong> <em>(Optional)</em></td><td><code>128</code></td><td>64 origin + 64 destination squares of previous move.</td><td><span class="pro">Pro:</span> temporal context.<br><span class="con">Con:</span> can add noise in small nets.</td></tr>
      </tbody></table></section>
      <section><h2>3. Architecture: Depth vs. Width</h2><ul>
        <li><strong>Width:</strong> more neurons capture more patterns, but cost grows as N<sub>i-1</sub> × N<sub>i</sub> and may cause overfitting or time losses.</li>
        <li><strong>Depth:</strong> more layers abstract tactics, but increase vanishing-gradient risk.</li>
        <li><strong>Fixed output:</strong> 1 <code>tanh</code> neuron in <code>[-1, +1]</code>.</li>
      </ul></section>
      <section><h2>4. Network Functions: Pros and Cons</h2>
      <h3>Optimizers</h3><table><thead><tr><th>Optimizer</th><th>Pros</th><th>Cons</th></tr></thead><tbody>
        <tr><td><code>SGD</code></td><td>Minimal RAM, simple and predictable.</td><td>Oscillates more; needs careful learning rate tuning.</td></tr>
        <tr><td><code>Momentum</code></td><td>Accelerates consistent directions and dampens noise.</td><td>Uses 1 extra buffer per weight; can overshoot.</td></tr>
        <tr><td><code>Adam</code></td><td>Fast initial convergence; handles varying gradient scales.</td><td>Uses 3x state memory (2 extra buffers per weight).</td></tr>
      </tbody></table>
      <h3>Hidden Activation & Initialization</h3><ul>
        <li><code>ReLU</code>: fast, but can suffer dead neurons; pair with <strong>He</strong>.</li>
        <li><code>LeakyReLU</code>: prevents dead neurons; pair with <strong>He</strong>.</li>
        <li><code>Tanh</code>: bounded in <code>[-1, +1]</code>, saturates at extremes; pair with <strong>Xavier</strong>.</li>
      </ul></section>
      <section><h2>5. Global Settings and Metrics</h2><ul>
        <li><strong>Official clock (min):</strong> accepts decimals (<code>0.05</code> to <code>600</code>). Turns red at <code>≤ 10%</code> remaining.</li>
        <li><strong>RAM budget (MiB):</strong> independent preventive limit for A and B.</li>
        <li><strong>Advanced settings:</strong> chess & efficiency weights (sum to <code>1.0</code>), training reference, and validation positions.</li>
      </ul></section>`
    },
    zh: {
      nav_open_tournament: '进入比赛 →',
      nav_home: '← 首页',
      nav_guide: '技术指南',
      footer_text: '开源项目 · 由 JohnConnor (Facundo Rinaldi) 用心开发，旨在让每个人都能直观学习神经网络的工作原理。',
      idx_badge: '开源 · 浏览器中的 AI 实验室',
      idx_h1: '让两个<span class="brandAccent">神经网络</span>在国际象棋中对弈',
      idx_sub: '一个交互式实验环境：设计神经网络架构，让它们在没有任何先验知识的情况下从零开始对弈，并实时观察它们每一轮的学习、训练与进化。',
      idx_cta_start: '开始体验 →',
      idx_cta_github: '在 GitHub 查看',
      idx_what_title: '你可以做什么？',
      idx_c1_t: '自定义网络架构',
      idx_c1_p: '为每个参赛网络配置隐藏层、神经元数量、激活函数（ReLU、Leaky ReLU、Tanh）、初始化器（He、Xavier）和优化器（SGD、Momentum、Adam）。',
      idx_c2_t: '棋盘输入特征',
      idx_c2_p: '自由选择网络接收的信息：768 个必选棋子平面，以及可选的机动性映射、规则状态和上一步棋。',
      idx_c3_t: '轮间训练',
      idx_c3_p: '每局结束后，网络在官方计时之外使用经验回放池进行训练，并受可配置的内存预算约束。',
      idx_c4_t: '实时指标与图表',
      idx_c4_p: '每轮追踪 6 项指标：综合得分、国际象棋积分、训练时间、训练误差、平均思考时间与子力验证误差。',
      idx_how_title: '如何运作',
      idx_s1_n: '第 1 步',
      idx_s1_t: '配置 Model A 与 Model B',
      idx_s1_p: '打开每个网络的设置，调整一个或多个参数，对比不同架构或超参数的表现。',
      idx_s2_n: '第 2 步',
      idx_s2_t: '开始比赛',
      idx_s2_p: '设置轮数和官方计时（支持小数以进行快棋测试）。双方每轮交替执白和执黑。',
      idx_s3_n: '第 3 步',
      idx_s3_t: '分析学习过程',
      idx_s3_p: '观察实时棋盘、效率统计表和误差曲线，理解每项技术选择对棋力的影响。',
      t_cap_w: '白方吃子：',
      t_cap_b: '黑方吃子：',
      t_elapsed: '比赛总用时',
      t_start: '开始比赛',
      t_stop: '停止',
      t_phase_ready: '准备就绪。配置完成后点击“开始比赛”。',
      t_th_comp: '参赛者',
      t_th_arch: '架构 / 参数',
      t_th_g: '胜',
      t_th_e: '和',
      t_th_p: '负',
      t_th_pts: '积分',
      t_th_train: '训练',
      t_th_eff: '效率',
      t_th_score: '总分',
      t_chart_title: '每轮综合表现',
      t_chart_label: '图表',
      t_opt_score: '累计综合得分',
      t_opt_chess: '官方象棋积分',
      t_opt_train: '每轮训练时间',
      t_opt_loss: '每轮训练误差',
      t_opt_think: '每步平均思考时间',
      t_opt_val: '子力验证误差',
      t_chart_info: '综合得分结合了棋力表现与训练效率。每局采用官方计分：胜 1 分，和 0.5 分，负 0 分。训练在局间进行，不消耗官方计时。',
      t_global_title: '⚙ 全局设置',
      t_rounds: '比赛轮数',
      t_clock_min: '每位棋手官方用时（分钟）',
      t_ram: '每个网络的预估内存上限 (MiB)',
      t_adv: '高级设置',
      t_adv_chess: '棋力表现权重',
      t_adv_eff: '训练效率权重',
      t_adv_ref: '训练参考时间（秒/轮）',
      t_adv_val: '验证局面数',
      t_ram_hint: '相同限制分别应用于 A 和 B，两者预算不相加：每个参赛者拥有相同的上限。该估算包含临时内存和回放缓冲区的余量；浏览器无法对单个网络强制实施严格的物理内存限制。',
      t_ram_est_title: '每个参赛者的预估',
      t_net_a_title: '配置参赛者 A',
      t_net_b_title: '配置参赛者 B',
      t_net_inputs: '神经输入',
      t_net_arch: '网络架构',
      t_net_layers: '隐藏层',
      t_net_funcs: '网络函数',
      t_net_save: '保存参赛者',
      t_net_sub: '此网络的独立配置。若仅对比网络架构，请保持双方的输入和训练参数一致。每次比赛权重都会从零初始化。',
      t_net_name: '参赛者名称',
      t_in_pieces_t: '棋子位置 · 768 输入',
      t_in_pieces_d: '必选：12 个棋子平面，每个 64 格，从当前走子方视角编码。',
      t_in_mob_t: '机动性 · 256',
      t_in_mob_d: '可用走法以及双方机动性映射。',
      t_in_rule_t: '对局状态 · 14',
      t_in_rule_d: '将军、王车易位权和吃过路兵。',
      t_in_last_t: '上一步棋 · 128',
      t_in_last_d: '上一步棋的起点和终点格。',
      t_opt_lbl: '优化器',
      t_act_lbl: '隐藏层激活',
      t_init_lbl: '权重初始化',
      t_lr_lbl: '学习率',
      t_learn_sec: '赛中学习参数',
      t_steps_lbl: '每局更新步数',
      t_replay_lbl: '经验回放容量',
      t_eps_lbl: 'Epsilon 探索率',
      t_mat_lbl: '子力先验权重',
      t_json_sec: '完整 JSON 配置',
      t_json_sub: '此 JSON 包含参赛者的全部独立配置。您可以粘贴 AI 生成的设计，应用到草稿并保存。',
      t_json_apply: '应用完整 JSON',
      t_json_export: '生成完整 JSON',
      t_json_copy: '复制 JSON',
      t_ai_prompt: '生成 AI 提示词',
      t_layer_n: '隐藏层',
      t_remove: '移除',
      t_add_layer: '＋ 添加层',
      t_total_inputs: '总输入数',
      t_req_word: '必选',
      t_opt_word: '可选',
      t_within_budget: '在预算内。',
      t_over_budget: '超出公共预算。',
      t_guide_how: '作用与影响',
      t_guide_enable: '启用后的作用',
      t_guide_req: '为什么是必选项',
      t_guide_depth: '深度与宽度如何影响网络',
      t_guide_json: 'JSON 包含内容及应用方式',
      t_cancel: '取消',
      t_save_global: '保存设置',
      t_help_title: '神经网络锦标赛指南',
      t_help_ok: '知道了',
      t_help_body: `<div class="helpSection"><h3>1. 这个项目是什么？</h3><p>这是一个在浏览器中运行的交互式人工智能实验室，两个神经网络（<strong>Model A</strong> 和 <strong>Model B</strong>）在这里下国际象棋。双方都从零开始，权重随机，没有开局库，完全通过对弈学习。</p></div><div class="helpSection"><h3>2. 每一轮会发生什么？</h3><ul><li><strong>正式对局：</strong>双方每轮交替执白和执黑，使用官方计时器。</li><li><strong>轮间训练：</strong>每局结束后，每个网络通过反向传播训练其经验回放池（<em>replay buffer</em>），不消耗官方计时。</li><li><strong>验证与指标：</strong>记录子力验证误差、训练误差与平均思考时间并更新图表。</li></ul></div><div class="helpSection"><h3>3. 如何配置与实验</h3><ul><li><strong>全局设置 (⚙)：</strong>设置轮数、每位棋手分钟数（支持小数）、内存预算和<em>高级设置</em>。</li><li><strong>A 与 B 设置（名称旁的 ⚙）：</strong>选择输入、隐藏层、激活函数、初始化器、优化器和学习率。</li><li><strong>导入 / 导出 JSON：</strong>可复制配置或生成 AI 提示词。</li></ul></div><div class="helpSection"><h3>4. 如何查看结果</h3><ul><li><strong>顶部表格：</strong>胜、和、负、积分、训练时间、效率与总分。</li><li><strong>每轮图表：</strong>6 项实时指标可切换。</li><li><strong>底部日志：</strong>详细记录每轮对局与训练。</li></ul></div><div class="helpSection"><h3>5. 学习建议</h3><p>保持 A 和 B 的其他选项完全相同，只改变一个参数（例如 <code>SGD</code> 对比 <code>Adam</code>），运行 10 轮以上以观察效果。</p></div><div class="helpSection"><h3>6. 关于</h3><p>本项目为<strong>开源项目 (Open Source)</strong>，由 <strong>JohnConnor (Facundo Rinaldi)</strong> 用心开发，旨在让每个人都能学习神经网络的工作原理。</p><div class="helpLinks"><a href="https://github.com/JohnConnorFTR/" target="_blank" rel="noopener noreferrer">GitHub: JohnConnorFTR</a><a href="https://www.linkedin.com/in/facundorinaldi91/" target="_blank" rel="noopener noreferrer">LinkedIn: facundorinaldi91</a><a href="https://www.instagram.com/facundorinaldi91/" target="_blank" rel="noopener noreferrer">Instagram: @facundorinaldi91</a></div></div>`,
      js_rounds_word: '轮',
      js_round_word: '轮',
      js_min_player: '分钟/棋手',
      js_per_net: '每个网络',
      js_white: '白方',
      js_black: '黑方',
      js_turn_of: '当前回合：',
      js_inputs: '输入',
      js_waiting_round: '等待第一轮完成',
      js_round_completed: '已完成轮次',
      g_title: '高级技术指南',
      g_lead: '详细介绍本实验室中神经网络的工作原理、每个参数的作用以及不同配置之间的优缺点对比。',
      g_s1_h: '1. 神经网络如何在本游戏中学习',
      g_s2_h: '2. 神经输入（棋盘表示）',
      g_s3_h: '3. 网络架构：深度与宽度',
      g_s4_h: '4. 网络函数：优点与缺点',
      g_s5_h: '5. 全局设置与评估指标',
      g_body: `<section><h2>1. 神经网络如何在本游戏中学习</h2>
      <p>与传统象棋引擎不同，这里的每个参赛者都是一个通过经验学习的<strong>参数化数学函数</strong>（多层感知机 MLP）：</p>
      <ol>
        <li><strong>初始状态：</strong>权重随机生成，没有开局库或人工启发式规则。</li>
        <li><strong>前向传播：</strong>轮到自己时，评估所有合法走法并输出 <code>[-1, +1]</code> 的评分。</li>
        <li><strong>经验回放池：</strong>保存对局局面；对局结束后，实际胜负结果作为学习信号。</li>
        <li><strong>反向传播：</strong>在轮间（不消耗官方计时）沿梯度反方向更新权重以降低误差。</li>
      </ol>
      <div class="callout"><strong>实验技巧：</strong>若想单独对比某项技术（例如 <code>Adam</code> 对比 <code>SGD</code>），请保持 A 和 B 的其他设置完全一致。</div></section>
      <section><h2>2. 神经输入（棋盘表示）</h2>
      <table><thead><tr><th>分组</th><th>输入数</th><th>编码内容</th><th>优点 / 缺点</th></tr></thead><tbody>
        <tr><td><strong>棋子位置</strong> <em>(必选)</em></td><td><code>768</code></td><td>从当前走子方视角的 12 个 64 格二值平面。</td><td><span class="pro">优点：</span>最基础的空间表示。<br><span class="con">局限：</span>不包含王车易位或机动性。</td></tr>
        <tr><td><strong>机动性</strong> <em>(可选)</em></td><td><code>256</code></td><td>双方的攻击格与合法移动映射。</td><td><span class="pro">优点：</span>有助识别子力活跃度。<br><span class="con">缺点：</span>增加 256 个输入与更多参数。</td></tr>
        <tr><td><strong>对局状态</strong> <em>(可选)</em></td><td><code>14</code></td><td>将军、易位权与吃过路兵。</td><td><span class="pro">优点：</span>开销极小（14）且提供关键规则。<br><span class="con">缺点：</span>初期影响较小。</td></tr>
        <tr><td><strong>上一步棋</strong> <em>(可选)</em></td><td><code>128</code></td><td>上一步的 64 起点 + 64 终点。</td><td><span class="pro">优点：</span>提供时间上下文。<br><span class="con">缺点：</span>小网络中可能引入噪声。</td></tr>
      </tbody></table></section>
      <section><h2>3. 网络架构：深度与宽度</h2><ul>
        <li><strong>宽度：</strong>神经元越多可记忆越多模式，但成本按 N<sub>i-1</sub> × N<sub>i</sub> 增长，可能导致过拟合或超时。</li>
        <li><strong>深度：</strong>更多层可抽象战术概念，但会增加梯度消失风险。</li>
        <li><strong>固定输出：</strong>1 个 <code>tanh</code> 神经元，范围 <code>[-1, +1]</code>。</li>
      </ul></section>
      <section><h2>4. 网络函数：优点与缺点</h2>
      <h3>优化器</h3><table><thead><tr><th>优化器</th><th>优点</th><th>缺点</th></tr></thead><tbody>
        <tr><td><code>SGD</code></td><td>内存占用最低，简单可预测。</td><td>震荡较大，需精细调节学习率。</td></tr>
        <tr><td><code>Momentum</code></td><td>加速一致方向并平滑噪声。</td><td>每个权重需额外 1 个状态缓存，可能过冲。</td></tr>
        <tr><td><code>Adam</code></td><td>初期收敛快，适应不同梯度尺度。</td><td>占用 3 倍状态内存（每个权重 2 个额外缓存）。</td></tr>
      </tbody></table>
      <h3>隐藏层激活与初始化</h3><ul>
        <li><code>ReLU</code>：速度快，但可能出现神经元死亡；建议搭配 <strong>He</strong>。</li>
        <li><code>LeakyReLU</code>：避免神经元死亡；建议搭配 <strong>He</strong>。</li>
        <li><code>Tanh</code>：输出在 <code>[-1, +1]</code>，极端值会饱和；建议搭配 <strong>Xavier</strong>。</li>
      </ul></section>
      <section><h2>5. 全局设置与评估指标</h2><ul>
        <li><strong>官方用时（分钟）：</strong>支持小数（<code>0.05</code> 至 <code>600</code>），剩余 <code>≤ 10%</code> 时变红。</li>
        <li><strong>内存预算 (MiB)：</strong>分别应用于 A 和 B 的预防性上限。</li>
        <li><strong>高级设置：</strong>棋力与效率权重（总和为 <code>1.0</code>）、训练参考时间及验证局面数。</li>
      </ul></section>`
    },
    ru: {
      nav_open_tournament: 'Открыть турнир →',
      nav_home: '← Главная',
      nav_guide: 'Техническое руководство',
      footer_text: 'Open Source · Создано с любовью JohnConnor (Facundo Rinaldi), чтобы каждый мог понять, как работают нейронные сети.',
      idx_badge: 'Open Source · ИИ-лаборатория в браузере',
      idx_h1: 'Устройте шахматный турнир двух <span class="brandAccent">Нейросетей</span>',
      idx_sub: 'Интерактивная среда для проектирования нейронных архитектур: сети играют с нуля без предварительных знаний, а вы в реальном времени наблюдаете, как они учатся, тренируются и развиваются от раунда к раунду.',
      idx_cta_start: 'Начать эксперимент →',
      idx_cta_github: 'Открыть на GitHub',
      idx_what_title: 'Что можно делать?',
      idx_c1_t: 'Гибкая архитектура',
      idx_c1_p: 'Настраивайте скрытые слои, число нейронов, функции активации (ReLU, Leaky ReLU, Tanh), инициализаторы (He, Xavier) и оптимизаторы (SGD, Momentum, Adam) для каждого участника.',
      idx_c2_t: 'Входные данные доски',
      idx_c2_p: 'Выбирайте, что видит сеть: 768 обязательных плоскостей фигур плюс опциональные карты мобильности, состояния правил и последнего хода.',
      idx_c3_t: 'Обучение между раундами',
      idx_c3_p: 'После каждой партии сети обучаются на буфере повторов вне официальных часов в рамках заданного бюджета ОЗУ.',
      idx_c4_t: 'Метрики и графики в реальном времени',
      idx_c4_p: 'Отслеживайте 6 метрик по раундам: итоговый рейтинг, шахматные очки, время обучения, ошибку обучения, среднее время хода и материальную валидацию.',
      idx_how_title: 'Как это работает',
      idx_s1_n: 'Шаг 1',
      idx_s1_t: 'Настройте Model A и Model B',
      idx_s1_p: 'Откройте настройки каждой сети и измените один или несколько параметров, чтобы сравнить их эффективность.',
      idx_s2_n: 'Шаг 2',
      idx_s2_t: 'Запустите турнир',
      idx_s2_p: 'Задайте количество раундов и контроль времени (поддерживаются дробные значения). Сети чередуют белый и чёрный цвета.',
      idx_s3_n: 'Шаг 3',
      idx_s3_t: 'Анализируйте обучение',
      idx_s3_p: 'Наблюдайте за доской, таблицей эффективности и кривыми ошибок, чтобы понять влияние каждого решения.',
      t_cap_w: 'Белые взяли:',
      t_cap_b: 'Чёрные взяли:',
      t_elapsed: 'Общее время турнира',
      t_start: 'Начать турнир',
      t_stop: 'Остановить',
      t_phase_ready: 'Готово. Настройте и нажмите «Начать турнир».',
      t_th_comp: 'Участник',
      t_th_arch: 'Архитектура / параметры',
      t_th_g: 'В',
      t_th_e: 'Н',
      t_th_p: 'П',
      t_th_pts: 'Очки',
      t_th_train: 'Обучение',
      t_th_eff: 'Эффект.',
      t_th_score: 'Итог',
      t_chart_title: 'Результативность по раундам',
      t_chart_label: 'График',
      t_opt_score: 'Накопленный рейтинг',
      t_opt_chess: 'Официальные очки',
      t_opt_train: 'Время обучения за раунд',
      t_opt_loss: 'Ошибка обучения за раунд',
      t_opt_think: 'Среднее время на ход',
      t_opt_val: 'Ошибка материальной валидации',
      t_chart_info: 'Итоговый рейтинг объединяет шахматный результат и эффективность обучения. В партиях используется официальный подсчёт: победа 1, ничья 0.5, поражение 0. Обучение проходит между партиями и не тратит время на часах.',
      t_global_title: '⚙ Глобальные настройки',
      t_rounds: 'Количество раундов',
      t_clock_min: 'Контроль времени на игрока (мин)',
      t_ram: 'Бюджет ОЗУ на сеть (МиБ)',
      t_adv: 'Расширенные настройки',
      t_adv_chess: 'Вес шахматного результата',
      t_adv_eff: 'Вес эффективности обучения',
      t_adv_ref: 'Эталон обучения (с/раунд)',
      t_adv_val: 'Позиции валидации',
      t_ram_hint: 'Один и тот же лимит применяется отдельно к A и B. Бюджеты не суммируются: каждый участник получает одинаковый максимум. Оценка включает запас для временной памяти и буфера повторов; браузер не позволяет задать строгий физический лимит.',
      t_ram_est_title: 'Оценка на участника',
      t_net_a_title: 'Настройка участника A',
      t_net_b_title: 'Настройка участника B',
      t_net_inputs: 'Нейронные входы',
      t_net_arch: 'Архитектура',
      t_net_layers: 'Скрытые слои',
      t_net_funcs: 'Функции сети',
      t_net_save: 'Сохранить участника',
      t_net_sub: 'Индивидуальные настройки сети. Для сравнения только архитектур оставьте входы и параметры обучения одинаковыми. Веса всегда инициализируются с нуля.',
      t_net_name: 'Имя участника',
      t_in_pieces_t: 'Позиция фигур · 768 входов',
      t_in_pieces_d: 'Обязательно: 12 плоскостей фигур по 64 клетки с позиции ходящего игрока.',
      t_in_mob_t: 'Мобильность · 256',
      t_in_mob_d: 'Доступные ходы и карты мобильности сторон.',
      t_in_rule_t: 'Состояние партии · 14',
      t_in_rule_d: 'Шах, права рокировки и взятие на проходе.',
      t_in_last_t: 'Последний ход · 128',
      t_in_last_d: 'Клетка начала и конца предыдущего хода.',
      t_opt_lbl: 'Оптимизатор',
      t_act_lbl: 'Скрытая активация',
      t_init_lbl: 'Инициализация весов',
      t_lr_lbl: 'Скорость обучения',
      t_learn_sec: 'Обучение в турнире',
      t_steps_lbl: 'Обновлений за партию',
      t_replay_lbl: 'Ёмкость буфера опыта',
      t_eps_lbl: 'Исследование epsilon',
      t_mat_lbl: 'Вес материального приора',
      t_json_sec: 'Полная настройка JSON',
      t_json_sub: 'Этот JSON содержит все индивидуальные настройки участника. Вы можете вставить конфиг от ИИ, применить к черновику и сохранить.',
      t_json_apply: 'Применить JSON',
      t_json_export: 'Создать JSON',
      t_json_copy: 'Копировать JSON',
      t_ai_prompt: 'Создать промпт для ИИ',
      t_layer_n: 'Скрытый слой',
      t_remove: 'Удалить',
      t_add_layer: '＋ Добавить слой',
      t_total_inputs: 'Всего входов',
      t_req_word: 'обязательных',
      t_opt_word: 'дополнительных',
      t_within_budget: 'В пределах бюджета.',
      t_over_budget: 'Превышает общий бюджет.',
      t_guide_how: 'Что делает и на что влияет',
      t_guide_enable: 'Что даёт включение',
      t_guide_req: 'Почему это обязательно',
      t_guide_depth: 'Как влияют глубина и ширина',
      t_guide_json: 'Что внутри JSON и как применить',
      t_cancel: 'Отмена',
      t_save_global: 'Сохранить настройки',
      t_help_title: 'Руководство по турниру нейросетей',
      t_help_ok: 'Понятно',
      t_help_body: `<div class="helpSection"><h3>1. О чём этот проект?</h3><p>Интерактивная ИИ-лаборатория в браузере, где две нейросети (<strong>Model A</strong> и <strong>Model B</strong>) играют в шахматы. Обе начинают с нуля со случайными весами и без дебютных книг.</p></div><div class="helpSection"><h3>2. Что происходит в каждом раунде?</h3><ul><li><strong>Официальная партия:</strong> сети чередуют белый и чёрный цвета с контролем времени.</li><li><strong>Обучение между раундами:</strong> после партии каждая сеть обучается на <em>replay buffer</em> методом обратного распространения ошибки без расхода часов.</li><li><strong>Валидация и метрики:</strong> измеряются ошибка валидации, ошибка обучения и среднее время хода.</li></ul></div><div class="helpSection"><h3>3. Настройка и эксперименты</h3><ul><li><strong>Глобальные настройки (⚙):</strong> раунды, минуты на игрока (с десятичными), бюджет ОЗУ и <em>Расширенные настройки</em>.</li><li><strong>Настройки A и B (⚙ рядом с именем):</strong> входы, скрытые слои, активация, инициализация, оптимизатор и скорость обучения.</li><li><strong>Импорт / Экспорт JSON:</strong> копирование конфигураций и генерация промпта для ИИ.</li></ul></div><div class="helpSection"><h3>4. Как читать результаты</h3><ul><li><strong>Верхняя таблица:</strong> победы, ничьи, поражения, очки, обучение, эффективность и итоговый рейтинг.</li><li><strong>График по раундам:</strong> 6 метрик в реальном времени.</li><li><strong>Нижний журнал:</strong> подробный отчёт по каждому раунду.</li></ul></div><div class="helpSection"><h3>5. Советы</h3><p>Оставьте все параметры A и B одинаковыми, кроме одного (например, <code>SGD</code> против <code>Adam</code>), чтобы увидеть его влияние за 10+ раундов.</p></div><div class="helpSection"><h3>6. О проекте</h3><p>Проект с открытым исходным кодом (<strong>Open Source</strong>), создан с любовью <strong>JohnConnor (Facundo Rinaldi)</strong>, чтобы каждый мог понять работу нейросетей.</p><div class="helpLinks"><a href="https://github.com/JohnConnorFTR/" target="_blank" rel="noopener noreferrer">GitHub: JohnConnorFTR</a><a href="https://www.linkedin.com/in/facundorinaldi91/" target="_blank" rel="noopener noreferrer">LinkedIn: facundorinaldi91</a><a href="https://www.instagram.com/facundorinaldi91/" target="_blank" rel="noopener noreferrer">Instagram: @facundorinaldi91</a></div></div>`,
      js_rounds_word: 'раундов',
      js_round_word: 'раунд',
      js_min_player: 'мин/игрок',
      js_per_net: 'на сеть',
      js_white: 'Белые',
      js_black: 'Чёрные',
      js_turn_of: 'Ход:',
      js_inputs: 'входов',
      js_waiting_round: 'Ожидание завершения первого раунда',
      js_round_completed: 'Завершённый раунд',
      g_title: 'Подробное техническое руководство',
      g_lead: 'Полный справочник о том, как работают нейросети в этой лаборатории, за что отвечает каждый параметр и каковы его плюсы и минусы.',
      g_s1_h: '1. Как нейросеть учится в этой игре',
      g_s2_h: '2. Входные данные (представление доски)',
      g_s3_h: '3. Архитектура: глубина против ширины',
      g_s4_h: '4. Функции сети: плюсы и минусы',
      g_s5_h: '5. Глобальные настройки и метрики',
      g_body: `<section><h2>1. Как нейросеть учится в этой игре</h2>
      <p>В отличие от классических шахматных движков, здесь каждый участник — <strong>параметризованная математическая функция</strong> (MLP), обучающаяся на опыте:</p>
      <ol>
        <li><strong>Начальное состояние:</strong> веса случайны, без дебютных книг и эвристик.</li>
        <li><strong>Forward Pass:</strong> в свой ход сеть оценивает каждый легальный ход в диапазоне <code>[-1, +1]</code>.</li>
        <li><strong>Replay Buffer:</strong> позиции сохраняются; после партии её исход служит сигналом обучения.</li>
        <li><strong>Backpropagation:</strong> между раундами (без траты часов) веса обновляются против градиента для снижения ошибки.</li>
      </ol>
      <div class="callout"><strong>Совет:</strong> чтобы изолировать эффект одной настройки (например, <code>Adam</code> против <code>SGD</code>), оставьте все остальные параметры A и B одинаковыми.</div></section>
      <section><h2>2. Входные данные (представление доски)</h2>
      <table><thead><tr><th>Группа</th><th>Входы</th><th>Что кодирует</th><th>Плюсы / Минусы</th></tr></thead><tbody>
        <tr><td><strong>Фигуры</strong> <em>(Обяз.)</em></td><td><code>768</code></td><td>12 бинарных плоскостей 64 клеток со стороны ходящего.</td><td><span class="pro">Плюс:</span> базовая пространственная карта.<br><span class="con">Минус:</span> нет явной рокировки и мобильности.</td></tr>
        <tr><td><strong>Мобильность</strong> <em>(Опц.)</em></td><td><code>256</code></td><td>Карты атак и доступных ходов обеих сторон.</td><td><span class="pro">Плюс:</span> помогает видеть активность.<br><span class="con">Минус:</span> +256 входов и больше весов.</td></tr>
        <tr><td><strong>Состояние</strong> <em>(Опц.)</em></td><td><code>14</code></td><td>Шах, права рокировки и взятие на проходе.</td><td><span class="pro">Плюс:</span> минимум затрат (14) для правил.<br><span class="con">Минус:</span> слабый эффект на старте.</td></tr>
        <tr><td><strong>Последний ход</strong> <em>(Опц.)</em></td><td><code>128</code></td><td>64 клетки откуда + 64 куда.</td><td><span class="pro">Плюс:</span> временной контекст.<br><span class="con">Минус:</span> может добавлять шум в малых сетях.</td></tr>
      </tbody></table></section>
      <section><h2>3. Архитектура: глубина против ширины</h2><ul>
        <li><strong>Ширина:</strong> больше нейронов запоминают больше паттернов, но затраты растут как N<sub>i-1</sub> × N<sub>i</sub>, возможны переобучение и проигрыш по времени.</li>
        <li><strong>Глубина:</strong> больше слоёв дают абстракции, но повышают риск затухания градиента.</li>
        <li><strong>Выход:</strong> 1 нейрон <code>tanh</code> в <code>[-1, +1]</code>.</li>
      </ul></section>
      <section><h2>4. Функции сети: плюсы и минусы</h2>
      <h3>Оптимизаторы</h3><table><thead><tr><th>Оптимизатор</th><th>Плюсы</th><th>Минусы</th></tr></thead><tbody>
        <tr><td><code>SGD</code></td><td>Минимум ОЗУ, простой и предсказуемый.</td><td>Сильнее колеблется, требует точного learning rate.</td></tr>
        <tr><td><code>Momentum</code></td><td>Ускоряет стабильные направления и гасит шум.</td><td>+1 буфер на вес, может проскочить минимум.</td></tr>
        <tr><td><code>Adam</code></td><td>Быстрая сходимость на старте.</td><td>Тройной расход памяти состояния (2 доп. буфера на вес).</td></tr>
      </tbody></table>
      <h3>Активация и инициализация</h3><ul>
        <li><code>ReLU</code>: быстрая, но возможны «мёртвые нейроны»; сочетайте с <strong>He</strong>.</li>
        <li><code>LeakyReLU</code>: избегает мёртвых нейронов; сочетайте с <strong>He</strong>.</li>
        <li><code>Tanh</code>: выход в <code>[-1, +1]</code>, насыщается на краях; сочетайте с <strong>Xavier</strong>.</li>
      </ul></section>
      <section><h2>5. Глобальные настройки и метрики</h2><ul>
        <li><strong>Контроль времени (мин):</strong> дробные значения (<code>0.05</code>–<code>600</code>). Красный при <code>≤ 10%</code>.</li>
        <li><strong>Бюджет ОЗУ (МиБ):</strong> независимый лимит для A и B.</li>
        <li><strong>Расширенные настройки:</strong> веса шахмат и эффективности (сумма <code>1.0</code>), эталон обучения и позиции валидации.</li>
      </ul></section>`
    },
    de: {
      nav_open_tournament: 'Turnier öffnen →',
      nav_home: '← Startseite',
      nav_guide: 'Technisches Handbuch',
      footer_text: 'Open Source · Mit Liebe entwickelt von JohnConnor (Facundo Rinaldi), damit jeder verstehen kann, wie neuronale Netze funktionieren.',
      idx_badge: 'Open Source · KI-Labor im Browser',
      idx_h1: 'Lass zwei <span class="brandAccent">Neuronale Netze</span> gegeneinander Schach spielen',
      idx_sub: 'Eine interaktive Umgebung, um neuronale Architekturen zu entwerfen, sie ohne Vorwissen gegeneinander antreten zu lassen und in Echtzeit zu beobachten, wie sie Runde für Runde lernen.',
      idx_cta_start: 'Erlebnis starten →',
      idx_cta_github: 'Auf GitHub ansehen',
      idx_what_title: 'Was kannst du tun?',
      idx_c1_t: 'Maßgeschneiderte Architekturen',
      idx_c1_p: 'Konfiguriere versteckte Schichten, Neuronen, Aktivierungsfunktionen (ReLU, Leaky ReLU, Tanh), Initialisierer (He, Xavier) und Optimierer (SGD, Momentum, Adam).',
      idx_c2_t: 'Bretteingaben',
      idx_c2_p: 'Wähle, was jedes Netz sieht: 768 obligatorische Figurenebenen sowie optionale Mobilitätskarten, Regelstatus und letzter Zug.',
      idx_c3_t: 'Training zwischen den Runden',
      idx_c3_p: 'Nach jeder Partie trainieren die Netze mit ihrem Replay-Buffer außerhalb der offiziellen Uhr unter einem konfigurierbaren RAM-Budget.',
      idx_c4_t: 'Live-Metriken & Diagramme',
      idx_c4_p: 'Verfolge 6 Metriken pro Runde: Gesamtpunktzahl, Schachpunkte, Trainingszeit, Trainingsfehler, durchschnittliche Bedenkzeit und Materialvalidierung.',
      idx_how_title: 'Wie es funktioniert',
      idx_s1_n: 'Schritt 1',
      idx_s1_t: 'Model A & Model B konfigurieren',
      idx_s1_p: 'Öffne die Einstellungen jedes Netzes und ändere einen oder mehrere Parameter, um Architekturen direkt zu vergleichen.',
      idx_s2_n: 'Schritt 2',
      idx_s2_t: 'Turnier starten',
      idx_s2_p: 'Lege Runden und Bedenkzeit fest (auch Dezimalwerte für Blitzpartien). Weiß und Schwarz wechseln jede Runde.',
      idx_s3_n: 'Schritt 3',
      idx_s3_t: 'Lernprozess analysieren',
      idx_s3_p: 'Beobachte das Live-Brett, die Effizienztabelle und die Fehlerkurven, um den Einfluss jeder technischen Entscheidung zu verstehen.',
      t_cap_w: 'Weiß geschlagen:',
      t_cap_b: 'Schwarz geschlagen:',
      t_elapsed: 'Gesamte Turnierzeit',
      t_start: 'Turnier starten',
      t_stop: 'Stopp',
      t_phase_ready: 'Bereit. Konfigurieren und auf „Turnier starten“ klicken.',
      t_th_comp: 'Teilnehmer',
      t_th_arch: 'Architektur / Parameter',
      t_th_g: 'S',
      t_th_e: 'U',
      t_th_p: 'N',
      t_th_pts: 'Pkt',
      t_th_train: 'Training',
      t_th_eff: 'Effizienz',
      t_th_score: 'Endpunktzahl',
      t_chart_title: 'Wettbewerbsleistung pro Runde',
      t_chart_label: 'Diagramm',
      t_opt_score: 'Kumulierte Gesamtpunktzahl',
      t_opt_chess: 'Offizielle Schachpunkte',
      t_opt_train: 'Trainingszeit pro Runde',
      t_opt_loss: 'Trainingsfehler pro Runde',
      t_opt_think: 'Durchschnittliche Zeit pro Zug',
      t_opt_val: 'Materialvalidierungsfehler',
      t_chart_info: 'Die Gesamtpunktzahl kombiniert Schachleistung und Trainingseffizienz. Jede Partie nutzt die offizielle Wertung: Sieg 1, Remis 0,5, Niederlage 0. Das Training findet zwischen den Partien statt und verbraucht keine Bedenkzeit.',
      t_global_title: '⚙ Globale Einstellungen',
      t_rounds: 'Anzahl der Runden',
      t_clock_min: 'Offizielle Bedenkzeit pro Spieler (Minuten)',
      t_ram: 'Geschätztes RAM-Budget pro Netz (MiB)',
      t_adv: 'Erweiterte Einstellungen',
      t_adv_chess: 'Gewicht Schachleistung',
      t_adv_eff: 'Gewicht Trainingseffizienz',
      t_adv_ref: 'Trainingsreferenz (s/Runde)',
      t_adv_val: 'Validierungspositionen',
      t_ram_hint: 'Dasselbe Limit gilt getrennt für A und B. Budgets werden nicht addiert: Jeder Teilnehmer hat dasselbe Maximum. Die Schätzung enthält Puffer für temporären Speicher und Replay; der Browser kann kein striktes physisches Limit erzwingen.',
      t_ram_est_title: 'Schätzung pro Teilnehmer',
      t_net_a_title: 'Teilnehmer A konfigurieren',
      t_net_b_title: 'Teilnehmer B konfigurieren',
      t_net_inputs: 'Neuronale Eingänge',
      t_net_arch: 'Architektur',
      t_net_layers: 'Versteckte Schichten',
      t_net_funcs: 'Netzfunktionen',
      t_net_save: 'Teilnehmer speichern',
      t_net_sub: 'Individuelle Einstellungen für dieses Netz. Um nur Architekturen zu vergleichen, lasse Eingaben und Trainingsparameter bei beiden gleich. Gewichte starten immer bei null.',
      t_net_name: 'Teilnehmername',
      t_in_pieces_t: 'Figurenposition · 768 Eingänge',
      t_in_pieces_d: 'Pflicht: 12 Figurenebenen à 64 Felder aus Sicht des Spielers am Zug.',
      t_in_mob_t: 'Mobilität · 256',
      t_in_mob_d: 'Verfügbare Züge sowie eigene/gegnerische Mobilitätskarten.',
      t_in_rule_t: 'Spielstatus · 14',
      t_in_rule_d: 'Schach, Rochaderechte und En passant.',
      t_in_last_t: 'Letzter Zug · 128',
      t_in_last_d: 'Start- und Zielfeld des vorherigen Zuges.',
      t_opt_lbl: 'Optimierer',
      t_act_lbl: 'Versteckte Aktivierung',
      t_init_lbl: 'Gewichtsinitialisierung',
      t_lr_lbl: 'Lernrate',
      t_learn_sec: 'Lernen im Turnier',
      t_steps_lbl: 'Updates pro Partie',
      t_replay_lbl: 'Replay-Buffer-Kapazität',
      t_eps_lbl: 'Epsilon-Exploration',
      t_mat_lbl: 'Material-Prior-Gewicht',
      t_json_sec: 'Vollständige JSON-Konfiguration',
      t_json_sub: 'Dieses JSON enthält die gesamte Einzelkonfiguration. Füge ein KI-Design ein, wende es auf den Entwurf an und speichere.',
      t_json_apply: 'JSON anwenden',
      t_json_export: 'JSON erzeugen',
      t_json_copy: 'JSON kopieren',
      t_ai_prompt: 'KI-Prompt erzeugen',
      t_layer_n: 'Versteckte Schicht',
      t_remove: 'Entfernen',
      t_add_layer: '＋ Schicht hinzufügen',
      t_total_inputs: 'Eingänge gesamt',
      t_req_word: 'Pflicht',
      t_opt_word: 'optional',
      t_within_budget: 'Im Budget.',
      t_over_budget: 'Überschreitet das gemeinsame Budget.',
      t_guide_how: 'Was es tut und wie es wirkt',
      t_guide_enable: 'Was die Aktivierung bringt',
      t_guide_req: 'Warum es erforderlich ist',
      t_guide_depth: 'Wie Tiefe und Breite wirken',
      t_guide_json: 'Was das JSON enthält und wie man es anwendet',
      t_cancel: 'Abbrechen',
      t_save_global: 'Einstellungen speichern',
      t_help_title: 'Leitfaden zum Neuronalen-Netz-Turnier',
      t_help_ok: 'Verstanden',
      t_help_body: `<div class="helpSection"><h3>1. Worum geht es?</h3><p>Ein interaktives KI-Labor im Browser, in dem zwei neuronale Netze (<strong>Model A</strong> und <strong>Model B</strong>) gegeneinander Schach spielen. Beide starten bei null mit zufälligen Gewichten und ohne Eröffnungsbuch.</p></div><div class="helpSection"><h3>2. Was passiert in jeder Runde?</h3><ul><li><strong>Offizielle Partie:</strong> Weiß und Schwarz wechseln jede Runde mit offizieller Uhr.</li><li><strong>Training zwischen den Runden:</strong> Nach jeder Partie trainiert jedes Netz auf seinem <em>Replay Buffer</em> per Backpropagation ohne Zeitverbrauch.</li><li><strong>Validierung & Metriken:</strong> Materialvalidierungsfehler, Trainingsfehler und Bedenkzeit werden erfasst.</li></ul></div><div class="helpSection"><h3>3. Konfiguration & Experimente</h3><ul><li><strong>Globale Einstellungen (⚙):</strong> Runden, Minuten pro Spieler (Dezimalwerte erlaubt), RAM-Budget und <em>Erweiterte Einstellungen</em>.</li><li><strong>A & B Einstellungen (⚙ neben dem Namen):</strong> Eingänge, versteckte Schichten, Aktivierung, Initialisierer, Optimierer und Lernrate.</li><li><strong>JSON Import / Export:</strong> Konfigurationen teilen oder einen KI-Prompt erzeugen.</li></ul></div><div class="helpSection"><h3>4. Ergebnisse lesen</h3><ul><li><strong>Obere Tabelle:</strong> Siege, Remis, Niederlagen, Punkte, Training, Effizienz und Endpunktzahl.</li><li><strong>Diagramm:</strong> 6 wählbare Live-Metriken.</li><li><strong>Unteres Protokoll:</strong> Detaillierte Rundenübersicht.</li></ul></div><div class="helpSection"><h3>5. Lerntipps</h3><p>Lasse alle Optionen zwischen A und B gleich bis auf eine (z. B. <code>SGD</code> vs <code>Adam</code>), um den Effekt über 10+ Runden zu isolieren.</p></div><div class="helpSection"><h3>6. Über das Projekt</h3><p>Dieses Projekt ist <strong>Open Source</strong> und wurde mit Liebe von <strong>JohnConnor (Facundo Rinaldi)</strong> entwickelt, damit jeder neuronale Netze verstehen kann.</p><div class="helpLinks"><a href="https://github.com/JohnConnorFTR/" target="_blank" rel="noopener noreferrer">GitHub: JohnConnorFTR</a><a href="https://www.linkedin.com/in/facundorinaldi91/" target="_blank" rel="noopener noreferrer">LinkedIn: facundorinaldi91</a><a href="https://www.instagram.com/facundorinaldi91/" target="_blank" rel="noopener noreferrer">Instagram: @facundorinaldi91</a></div></div>`,
      js_rounds_word: 'Runden',
      js_round_word: 'Runde',
      js_min_player: 'Min/Spieler',
      js_per_net: 'pro Netz',
      js_white: 'Weiß',
      js_black: 'Schwarz',
      js_turn_of: 'Am Zug:',
      js_inputs: 'Eingänge',
      js_waiting_round: 'Warte auf die erste abgeschlossene Runde',
      js_round_completed: 'Abgeschlossene Runde',
      g_title: 'Erweitertes Technisches Handbuch',
      g_lead: 'Vollständige Referenz zur Funktionsweise neuronaler Netze in diesem Labor, zur Wirkung jedes Parameters sowie zu Vor- und Nachteilen.',
      g_s1_h: '1. Wie ein neuronales Netz in diesem Spiel lernt',
      g_s2_h: '2. Neuronale Eingaben (Brettdarstellung)',
      g_s3_h: '3. Architektur: Tiefe vs. Breite',
      g_s4_h: '4. Netzfunktionen: Vor- und Nachteile',
      g_s5_h: '5. Globale Einstellungen und Metriken',
      g_body: `<section><h2>1. Wie ein neuronales Netz in diesem Spiel lernt</h2>
      <p>Anders als klassische Schach-Engines ist jeder Teilnehmer hier eine <strong>parametrisierte mathematische Funktion</strong> (MLP), die aus Erfahrung lernt:</p>
      <ol>
        <li><strong>Startzustand:</strong> Gewichte sind zufällig, ohne Eröffnungsbuch oder Heuristiken.</li>
        <li><strong>Forward Pass:</strong> Am Zug bewertet das Netz jeden legalen Zug im Bereich <code>[-1, +1]</code>.</li>
        <li><strong>Replay Buffer:</strong> Positionen werden gespeichert; das Partieergebnis dient als Lernsignal.</li>
        <li><strong>Backpropagation:</strong> Zwischen den Runden (ohne Zeitverbrauch) werden Gewichte entgegen dem Gradienten angepasst.</li>
      </ol>
      <div class="callout"><strong>Tipp:</strong> Um eine Technik (z. B. <code>Adam</code> vs. <code>SGD</code>) zu isolieren, lasse alle anderen Optionen bei A und B gleich.</div></section>
      <section><h2>2. Neuronale Eingaben (Brettdarstellung)</h2>
      <table><thead><tr><th>Gruppe</th><th>Eingänge</th><th>Kodierung</th><th>Vor- / Nachteile</th></tr></thead><tbody>
        <tr><td><strong>Figuren</strong> <em>(Pflicht)</em></td><td><code>768</code></td><td>12 binäre 64-Felder-Ebenen aus Sicht des Zugrechts.</td><td><span class="pro">Vorteil:</span> räumliche Basis.<br><span class="con">Nachteil:</span> keine explizite Rochade/Mobilität.</td></tr>
        <tr><td><strong>Mobilität</strong> <em>(Opt.)</em></td><td><code>256</code></td><td>Angriffs- und Zugkarten beider Seiten.</td><td><span class="pro">Vorteil:</span> erkennt Aktivität.<br><span class="con">Nachteil:</span> +256 Eingänge und mehr Gewichte.</td></tr>
        <tr><td><strong>Spielstatus</strong> <em>(Opt.)</em></td><td><code>14</code></td><td>Schach, Rochaderechte, En passant.</td><td><span class="pro">Vorteil:</span> kaum Kosten (14) für Regeln.<br><span class="con">Nachteil:</span> anfangs geringer Effekt.</td></tr>
        <tr><td><strong>Letzter Zug</strong> <em>(Opt.)</em></td><td><code>128</code></td><td>64 Start- + 64 Zielfelder.</td><td><span class="pro">Vorteil:</span> zeitlicher Kontext.<br><span class="con">Nachteil:</span> kann bei kleinen Netzen rauschen.</td></tr>
      </tbody></table></section>
      <section><h2>3. Architektur: Tiefe vs. Breite</h2><ul>
        <li><strong>Breite:</strong> mehr Neuronen erfassen mehr Muster, aber Kosten wachsen mit N<sub>i-1</sub> × N<sub>i</sub> (Gefahr von Overfitting/Zeitverlust).</li>
        <li><strong>Tiefe:</strong> mehr Schichten abstrahieren Taktik, erhöhen aber das Vanishing-Gradient-Risiko.</li>
        <li><strong>Fester Ausgang:</strong> 1 <code>tanh</code>-Neuron in <code>[-1, +1]</code>.</li>
      </ul></section>
      <section><h2>4. Netzfunktionen: Vor- und Nachteile</h2>
      <h3>Optimierer</h3><table><thead><tr><th>Optimierer</th><th>Vorteile</th><th>Nachteile</th></tr></thead><tbody>
        <tr><td><code>SGD</code></td><td>Minimaler RAM, einfach und vorhersehbar.</td><td>Schwankt stärker, braucht feine Lernrate.</td></tr>
        <tr><td><code>Momentum</code></td><td>Beschleunigt konsistente Richtungen.</td><td>+1 Puffer pro Gewicht, kann überschießen.</td></tr>
        <tr><td><code>Adam</code></td><td>Schnelle Anfangskonvergenz.</td><td>Dreifacher Zustandsspeicher (2 Extra-Puffer).</td></tr>
      </tbody></table>
      <h3>Aktivierung & Initialisierung</h3><ul>
        <li><code>ReLU</code>: schnell, aber Risiko toter Neuronen; mit <strong>He</strong> kombinieren.</li>
        <li><code>LeakyReLU</code>: vermeidet tote Neuronen; mit <strong>He</strong> kombinieren.</li>
        <li><code>Tanh</code>: Ausgang in <code>[-1, +1]</code>, sättigt an Rändern; mit <strong>Xavier</strong> kombinieren.</li>
      </ul></section>
      <section><h2>5. Globale Einstellungen und Metriken</h2><ul>
        <li><strong>Bedenkzeit (Min):</strong> Dezimalwerte (<code>0.05</code>–<code>600</code>). Wird bei <code>≤ 10%</code> rot.</li>
        <li><strong>RAM-Budget (MiB):</strong> unabhängiges Limit für A und B.</li>
        <li><strong>Erweitert:</strong> Gewichte für Schach & Effizienz (Summe <code>1.0</code>), Trainingsreferenz und Validierungspositionen.</li>
      </ul></section>`
    }
  };

  function getLang(){
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && DICT[saved]) return saved;
    const nav = String(navigator.language || navigator.userLanguage || 'en').slice(0, 2).toLowerCase();
    return DICT[nav] ? nav : 'en';
  }

  function applyLang(lang){
    const code = DICT[lang] ? lang : 'es';
    localStorage.setItem(STORAGE_KEY, code);
    document.documentElement.lang = code;
    const map = DICT[code];
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (map[key] !== undefined) el.textContent = map[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      if (map[key] !== undefined) el.innerHTML = map[key];
    });
    const sel = document.getElementById('langSelect');
    if (sel && sel.value !== code) sel.value = code;
    window.dispatchEvent(new CustomEvent('nnt:langchange', { detail: code }));
  }

  function initLangSelector(){
    const sel = document.getElementById('langSelect');
    if (!sel) return;
    sel.innerHTML = '';
    Object.entries(LANGS).forEach(([code, label]) => {
      const opt = document.createElement('option');
      opt.value = code;
      opt.textContent = label;
      sel.appendChild(opt);
    });
    sel.value = getLang();
    sel.addEventListener('change', () => applyLang(sel.value));
  }

  window.NNT_I18N = {
    getLang,
    applyLang,
    t: (key) => (DICT[getLang()] && DICT[getLang()][key]) || DICT.es[key] || key
  };

  document.addEventListener('DOMContentLoaded', () => {
    initLangSelector();
    applyLang(getLang());
  });
})();
