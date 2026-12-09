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
      idx_c1_p: 'Configurá capas ocultas, neuronas, funciones de activación (ReLU, Leaky ReLU, Tanh, Sigmoid, SiLU, GELU), activación de salida (Tanh o Sigmoid), inicializadores (He, Xavier) y optimizadores (SGD, Momentum, Adam) para cada competidor.',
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
      t_report_button: 'Ver informe',
      t_report_title: 'Informe completo del torneo',
      t_report_copy: 'Copiar informe',
      t_report_close: 'Cerrar',
      t_report_copied: 'Informe copiado al portapapeles.',
      t_report_copy_failed: 'No se pudo copiar automáticamente. El informe quedó seleccionado; copiá con Ctrl+C.',
      t_report_generation_failed: 'No se pudo generar el informe',
      t_phase_ready: 'Listo. Configurá y tocá "Iniciar torneo".',
      t_th_comp: 'Competidor',
      t_th_arch: 'Arquitectura / parámetros',
      t_th_g: 'G',
      t_th_e: 'E',
      t_th_p: 'P',
      t_th_pts: 'Pts',
      t_th_train: 'Entrenamiento',
      t_th_eff: 'Eficiencia',
      t_th_score: 'Puntaje experimental',
      t_chart_title: 'Rendimiento competitivo por ronda',
      t_chart_label: 'Gráfico',
      t_opt_score: 'Puntaje experimental ponderado',
      t_opt_chess: 'Puntos oficiales de ajedrez',
      t_opt_train: 'Tiempo de entrenamiento por ronda',
      t_opt_loss: 'Error de entrenamiento por ronda',
      t_opt_think: 'Pensamiento medio por jugada',
      t_opt_val: 'Error de validación material',
      t_chart_info: 'El puntaje experimental ponderado combina rendimiento ajedrecístico y eficiencia de entrenamiento; es informativo y no determina al ganador. El torneo se decide por puntos oficiales de ajedrez y la eficiencia solo desempata si esos puntos son iguales. Cada partida usa victoria 1, empate 0,5 y derrota 0. El entrenamiento ocurre entre partidas y no consume el reloj oficial.',
      t_global_title: '🔧 Configuración global',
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
      t_residual_label: 'Conexiones residuales',
      t_residual_help: 'Suma la activación de la capa oculta anterior a la siguiente si ambas tienen el mismo ancho. Necesita al menos un par consecutivo de igual tamaño.',
      t_experimental_title: 'Experimental',
      t_quantization_label: 'Cuantización INT8',
      t_quantization_help: 'Mantiene los pesos Float32 para entrenar y crea una copia INT8 para inferencia. Puede consumir más memoria, cambiar las jugadas y no garantiza acelerar JavaScript.',
      t_quantization_mode: 'Modo de cuantización',
      t_quantization_manual: 'Manual: activar durante el torneo',
      t_quantization_automatic: 'Automático: usar INT8 todo el torneo',
      t_live_quant_heading: 'Cuantización INT8 manual',
      t_live_quant_activate: 'Activar cuantización INT8',
      t_live_quant_deactivate: 'Desactivar cuantización INT8',
      t_live_quant_auto: 'Cuantización automática',
      t_live_quant_state_float: 'Float32 activo',
      t_live_quant_state_int8: 'INT8 activo',
      t_live_quant_pending_enable: 'INT8 se activará en la próxima ronda, tras esta partida y su entrenamiento.',
      t_live_quant_pending_disable: 'INT8 se desactivará en la próxima ronda, tras esta partida y su entrenamiento.',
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
      t_output_act_lbl: 'Activación de salida',
      t_init_lbl: 'Inicialización de pesos',
      t_lr_lbl: 'Tasa de aprendizaje',
      t_learn_sec: 'Aprendizaje durante el torneo',
      t_steps_lbl: 'Actualizaciones por partida',
      t_replay_lbl: 'Capacidad de memoria de experiencias',
      t_eps_lbl: 'Exploración epsilon',
      t_mat_lbl: 'Peso de valoración material',
      t_json_sec: 'Configuración completa por JSON',
      t_json_sub: 'Este JSON contiene toda la configuración individual del participante, incluidas las conexiones residuales y la cuantización experimental. Podés pegar un diseño generado por una IA, aplicarlo al borrador y guardarlo con «Guardar participante».',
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
      t_guide_more: 'Ver más detalles',
      t_guide_req: 'Por qué es obligatorio',
      t_guide_depth: 'Cómo afectan la profundidad y la anchura',
      t_guide_json: 'Qué contiene el JSON y cómo aplicarlo',
      t_opt_sgd_info: 'SGD (sin matrices adicionales)',
      t_opt_mom_info: 'Momentum (1 estado adicional por parámetro)',
      t_opt_adam_info: 'Adam (2 estados adicionales por parámetro)',
      t_title_help: 'Guía y tutorial del proyecto',
      t_title_global: 'Configuración global',
      t_title_net_sum: 'Resumen estimado de arquitectura, cantidad de parámetros y memoria utilizada.',
      t_title_net_val: 'Mensajes de validación que indican qué valor corregir o por qué excede la memoria.',
      t_title_adv_chess: 'Peso de los puntos de ajedrez en el puntaje experimental ponderado; no cambia el criterio del ganador.',
      t_title_adv_eff: 'Peso de la eficiencia en el puntaje experimental ponderado; en el resultado del torneo solo desempata.',
      t_title_adv_ref: 'Segundos por ronda que equivalen a 50/100 de eficiencia.',
      t_title_adv_val: 'Cantidad de tableros de prueba evaluados tras cada ronda.',
      t_cancel: 'Cancelar',
      t_save_global: 'Guardar configuración',
      t_help_title: 'Guía del Torneo de Redes Neuronales',
      t_help_ok: 'Entendido',
      t_help_body: `<div class="helpSection"><h3>1. ¿De qué trata este proyecto?</h3><p>Es un laboratorio interactivo de inteligencia artificial donde dos redes neuronales (<strong>Model A</strong> y <strong>Model B</strong>) compiten jugando al ajedrez en tu navegador. Ambas empiezan desde cero, con pesos aleatorios y sin libros de aperturas: aprenden exclusivamente de las partidas que juegan entre sí.</p></div><div class="helpSection"><h3>2. ¿Qué ocurre en cada ronda?</h3><ul><li><strong>Partida oficial:</strong> las redes alternan Blancas y Negras en cada ronda usando el reloj oficial configurado.</li><li><strong>Entrenamiento entre rondas:</strong> al terminar la partida, cada red entrena con las posiciones vividas (<em>replay buffer</em>) usando retropropagación. Este entrenamiento <strong>no consume reloj oficial</strong>.</li><li><strong>Validación y métricas:</strong> se mide el error de validación material, el error de entrenamiento, el tiempo medio por jugada y se actualiza el gráfico comparativo.</li></ul></div><div class="helpSection"><h3>3. Cómo configurar y experimentar</h3><ul><li><strong>Configuración global (🔧):</strong> definí rondas, minutos por jugador (admite decimales), presupuesto de RAM y <em>Ajustes avanzados</em>.</li><li><strong>Configuración de A y B (🔧 junto a cada nombre):</strong> elegí entradas, capas ocultas, activación, inicializador, optimizador y tasa de aprendizaje.</li><li><strong>Importar / Exportar JSON:</strong> podés copiar la configuración o generar un prompt para IA.</li></ul></div><div class="helpSection"><h3>4. Cómo leer los resultados</h3><ul><li><strong>Tabla superior:</strong> Ganadas, Empatadas, Perdidas, Puntos, entrenamiento, Eficiencia y Puntaje final.</li><li><strong>Gráfico por ronda:</strong> 6 métricas seleccionables en tiempo real.</li><li><strong>Registro inferior:</strong> detalla jugada a jugada cada ronda y su entrenamiento.</li></ul></div><div class="helpSection"><h3>5. Consejos para aprender</h3><p>Dejá iguales todas las opciones de A y B excepto una (ej. <code>SGD</code> vs <code>Adam</code>) para aislar su efecto a lo largo de 10 o más rondas.</p></div><div class="helpSection"><h3>6. Acerca de</h3><p>Este proyecto es <strong>Open Source</strong> y fue desarrollado con cariño por <strong>JohnConnor (Facundo Rinaldi)</strong>, con el objetivo de que todos puedan aprender cómo funcionan las redes neuronales.</p><div class="helpLinks"><a href="https://github.com/JohnConnorFTR/" target="_blank" rel="noopener noreferrer">GitHub: JohnConnorFTR</a><a href="https://www.linkedin.com/in/facundorinaldi91/" target="_blank" rel="noopener noreferrer">LinkedIn: facundorinaldi91</a><a href="https://www.instagram.com/facundorinaldi91/" target="_blank" rel="noopener noreferrer">Instagram: @facundorinaldi91</a></div></div>`,
      // Dynamic JS strings
      js_rounds_word: 'rondas',
      js_round_word: 'ronda',
      js_min_player: 'min/jugador',
      js_sec_player: 's/jugador',
      js_per_net: 'por red',
      js_white: 'Blancas',
      js_black: 'Negras',
      js_turn_of: 'Turno de',
      js_inputs: 'entradas',
      js_waiting_round: 'Esperando la primera ronda completada',
      js_round_completed: 'Ronda completada',
      js_last_round: 'Última ronda',
      js_rounds_done: 'Rondas completadas',
      log_new_tournament: 'Torneo nuevo',
      log_round: 'Ronda',
      log_of: 'de',
      log_has_white: 'tiene blancas',
      log_white_won: 'ganan Blancas',
      log_black_won: 'ganan Negras',
      log_draw: 'tablas',
      log_moves: 'jugadas',
      log_think: 'pensamiento',
      log_train: 'Entrenamiento',
      log_pos_in_mem: 'en memoria',
      log_positions: 'posiciones',
      log_train_err: 'Error entrenamiento',
      log_quantized_turns: 'Turnos en modo INT8',
      log_val_mat: 'validación material',
      log_chess_score: 'Marcador ajedrez',
      log_exp_score: 'puntaje experimental',
      log_post_train: 'Entrenamiento posterior a la ronda',
      log_updating: 'Actualizando redes con sus experiencias. Los relojes oficiales permanecen detenidos.',
      log_round_done: 'completada',
      log_finished: 'Torneo finalizado',
      log_stopped: 'Torneo detenido',
      log_winner_exp: 'Ganador del torneo (ajedrez primero)',
      log_winner_chess: 'Ganador ajedrecístico',
      log_tie: 'Empate',
      c_score_i: 'Métrica experimental informativa: combina rendimiento ajedrecístico y eficiencia con los pesos configurados. No decide al ganador; el torneo se decide por puntos de ajedrez y la eficiencia solo desempata.',
      c_chess_i: 'Puntuación ajedrecística sin bonificaciones: victoria 1, empate 0,5, derrota 0. Este resultado no se modifica por la velocidad de entrenamiento.',
      c_train_i: 'Tiempo real para construir objetivos TD(lambda), agregar experiencias y ejecutar las actualizaciones de gradiente. Ocurre después de la partida y no consume el reloj FIDE.',
      c_loss_i: 'Error absoluto promedio de las muestras usadas en las actualizaciones de esa ronda. Más bajo significa mejor ajuste a esos objetivos, no necesariamente mejores jugadas.',
      c_think_i: 'Tiempo consumido durante los turnos de cada red, dividido por la cantidad de jugadas que realizó. Este tiempo sí se descuenta del reloj oficial de la partida.',
      c_val_i: 'Error sobre posiciones fijas que no se usan para entrenar. El objetivo es una valoración material simple; mide generalización de ese criterio, no fuerza ajedrecística completa.',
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
        <li><strong>Salida configurable:</strong> 1 neurona con <code>tanh</code> o <code>sigmoid</code>; la sigmoide se reescala a <code>[-1, +1]</code> para evaluar posiciones.</li>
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
        <li><code>Sigmoid</code>: salida en <code>[0, 1]</code>; puede saturarse en los extremos. La inicialización y profundidad influyen en sus gradientes.</li>
        <li><code>SiLU</code>: transición suave <code>x·sigmoid(x)</code> que conserva parte de la señal negativa; requiere más cálculo que ReLU.</li>
        <li><code>GELU</code>: pondera suavemente las entradas; en este motor usa aproximación tanh y requiere más cálculo que ReLU.</li>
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
      idx_c1_p: 'Configure hidden layers, neurons, hidden activations (ReLU, Leaky ReLU, Tanh, Sigmoid, SiLU, GELU), output activation (Tanh or Sigmoid), initializers (He, Xavier), and optimizers (SGD, Momentum, Adam) for each competitor.',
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
      t_report_button: 'View report',
      t_report_title: 'Complete tournament report',
      t_report_copy: 'Copy report',
      t_report_close: 'Close',
      t_report_copied: 'Report copied to clipboard.',
      t_report_copy_failed: 'Could not copy automatically. The report is selected; press Ctrl+C to copy.',
      t_report_generation_failed: 'Could not generate the report',
      t_phase_ready: 'Ready. Configure and click "Start tournament".',
      t_th_comp: 'Competitor',
      t_th_arch: 'Architecture / parameters',
      t_th_g: 'W',
      t_th_e: 'D',
      t_th_p: 'L',
      t_th_pts: 'Pts',
      t_th_train: 'Training',
      t_th_eff: 'Efficiency',
      t_th_score: 'Experimental score',
      t_chart_title: 'Competitive performance per round',
      t_chart_label: 'Chart',
      t_opt_score: 'Weighted experimental score',
      t_opt_chess: 'Official chess points',
      t_opt_train: 'Training time per round',
      t_opt_loss: 'Training loss per round',
      t_opt_think: 'Average thinking per move',
      t_opt_val: 'Material validation error',
      t_chart_info: 'The weighted experimental score combines chess performance and training efficiency; it is informational and does not determine the winner. Tournament results use official chess points, with efficiency only breaking a tie. Each game uses official scoring: win 1, draw 0.5, loss 0. Training happens between games and does not consume the official clock.',
      t_global_title: '🔧 Global settings',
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
      t_residual_label: 'Residual connections',
      t_residual_help: 'Adds the previous hidden layer activation to the next when both have the same width. At least one consecutive equal-width pair is required.',
      t_experimental_title: 'Experimental',
      t_quantization_label: 'INT8 quantization',
      t_quantization_help: 'Keeps Float32 weights for training and creates an INT8 inference copy. It can use more memory, change move choices, and is not guaranteed to speed up JavaScript.',
      t_quantization_mode: 'Quantization mode',
      t_quantization_manual: 'Manual: toggle during the tournament',
      t_quantization_automatic: 'Automatic: use INT8 for the whole tournament',
      t_live_quant_heading: 'Manual INT8 quantization',
      t_live_quant_activate: 'Enable INT8 quantization',
      t_live_quant_deactivate: 'Disable INT8 quantization',
      t_live_quant_auto: 'Automatic quantization',
      t_live_quant_state_float: 'Float32 active',
      t_live_quant_state_int8: 'INT8 active',
      t_live_quant_pending_enable: 'INT8 will activate next round, after the current game and training.',
      t_live_quant_pending_disable: 'INT8 will deactivate next round, after the current game and training.',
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
      t_output_act_lbl: 'Output activation',
      t_init_lbl: 'Weight initialization',
      t_lr_lbl: 'Learning rate',
      t_learn_sec: 'In-tournament learning',
      t_steps_lbl: 'Updates per game',
      t_replay_lbl: 'Replay buffer capacity',
      t_eps_lbl: 'Epsilon exploration',
      t_mat_lbl: 'Material prior weight',
      t_json_sec: 'Full JSON configuration',
      t_json_sub: 'This JSON contains the full individual competitor configuration, including residual connections and experimental quantization. Paste an AI-generated design, apply it to the draft, and save.',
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
      t_guide_more: 'See more details',
      t_guide_req: 'Why it is required',
      t_guide_depth: 'How depth and width affect the network',
      t_guide_json: 'What the JSON contains and how to apply it',
      t_opt_sgd_info: 'SGD (no extra state matrices)',
      t_opt_mom_info: 'Momentum (1 extra state per parameter)',
      t_opt_adam_info: 'Adam (2 extra states per parameter)',
      t_title_help: 'Project guide and tutorial',
      t_title_global: 'Global settings',
      t_title_net_sum: 'Estimated summary of architecture, parameter count, and memory usage.',
      t_title_net_val: 'Validation messages showing what to fix or why memory exceeds budget.',
      t_title_adv_chess: 'Weight of chess points in the weighted experimental score; it does not change the winner criterion.',
      t_title_adv_eff: 'Weight of training efficiency in the weighted experimental score; in the tournament it only breaks ties.',
      t_title_adv_ref: 'Seconds per round equal to 50/100 efficiency.',
      t_title_adv_val: 'Number of test boards evaluated after each round.',
      t_cancel: 'Cancel',
      t_save_global: 'Save settings',
      t_help_title: 'Neural Network Tournament Guide',
      t_help_ok: 'Got it',
      t_help_body: `<div class="helpSection"><h3>1. What is this project?</h3><p>An interactive AI laboratory where two neural networks (<strong>Model A</strong> and <strong>Model B</strong>) compete at chess in your browser. Both start from scratch with random weights and no opening books: they learn solely from playing each other.</p></div><div class="helpSection"><h3>2. What happens in each round?</h3><ul><li><strong>Official game:</strong> networks alternate White and Black using the official clock.</li><li><strong>Between-round training:</strong> after each game, each network trains on its <em>replay buffer</em> via backpropagation without consuming the official clock.</li><li><strong>Validation & metrics:</strong> material validation error, training loss, and average thinking time are recorded and plotted.</li></ul></div><div class="helpSection"><h3>3. How to configure & experiment</h3><ul><li><strong>Global settings (🔧):</strong> set rounds, minutes per player (decimals allowed), RAM budget, and <em>Advanced settings</em>.</li><li><strong>A & B settings (🔧 next to each name):</strong> choose inputs, hidden layers, activation, initializer, optimizer, and learning rate.</li><li><strong>Import / Export JSON:</strong> copy configurations or generate an AI prompt.</li></ul></div><div class="helpSection"><h3>4. Reading the results</h3><ul><li><strong>Top table:</strong> Wins, Draws, Losses, Points, training time, Efficiency, and Final score.</li><li><strong>Per-round chart:</strong> 6 selectable live metrics.</li><li><strong>Bottom log:</strong> detailed round-by-round breakdown.</li></ul></div><div class="helpSection"><h3>5. Learning tips</h3><p>Keep all options identical between A and B except one (e.g. <code>SGD</code> vs <code>Adam</code>) to isolate its effect over 10+ rounds.</p></div><div class="helpSection"><h3>6. About</h3><p>This project is <strong>Open Source</strong> and was built with care by <strong>JohnConnor (Facundo Rinaldi)</strong> so everyone can learn how neural networks work.</p><div class="helpLinks"><a href="https://github.com/JohnConnorFTR/" target="_blank" rel="noopener noreferrer">GitHub: JohnConnorFTR</a><a href="https://www.linkedin.com/in/facundorinaldi91/" target="_blank" rel="noopener noreferrer">LinkedIn: facundorinaldi91</a><a href="https://www.instagram.com/facundorinaldi91/" target="_blank" rel="noopener noreferrer">Instagram: @facundorinaldi91</a></div></div>`,
      js_rounds_word: 'rounds',
      js_round_word: 'round',
      js_min_player: 'min/player',
      js_sec_player: 's/player',
      js_per_net: 'per net',
      js_white: 'White',
      js_black: 'Black',
      js_turn_of: 'Turn:',
      js_inputs: 'inputs',
      js_waiting_round: 'Waiting for the first completed round',
      js_round_completed: 'Completed round',
      js_last_round: 'Last round',
      js_rounds_done: 'Completed rounds',
      log_new_tournament: 'New tournament',
      log_round: 'Round',
      log_of: 'of',
      log_has_white: 'plays White',
      log_white_won: 'White wins',
      log_black_won: 'Black wins',
      log_draw: 'draw',
      log_moves: 'moves',
      log_think: 'thinking',
      log_train: 'Training',
      log_pos_in_mem: 'in memory',
      log_positions: 'positions',
      log_train_err: 'Training loss',
      log_quantized_turns: 'Turns in INT8 mode',
      log_val_mat: 'material validation',
      log_chess_score: 'Chess score',
      log_exp_score: 'experimental score',
      log_post_train: 'Post-round training',
      log_updating: 'Updating networks with their experiences. Official clocks remain stopped.',
      log_round_done: 'completed',
      log_finished: 'Tournament finished',
      log_stopped: 'Tournament stopped',
      log_winner_exp: 'Tournament winner (chess first)',
      log_winner_chess: 'Chess winner',
      log_tie: 'Tie',
      c_score_i: 'Informational experimental metric: combines chess performance and efficiency using the configured weights. It does not decide the winner; official chess points decide, with efficiency only breaking ties.',
      c_chess_i: 'Pure chess score without bonuses: win 1, draw 0.5, loss 0. Not affected by training speed.',
      c_train_i: 'Actual time to build TD(lambda) targets, add experiences, and run gradient updates. Happens after the game and does not use the official clock.',
      c_loss_i: 'Mean absolute error of the samples used in that round updates. Lower means better fit to those targets, not necessarily stronger moves.',
      c_think_i: 'Time spent during each network turns, divided by the number of moves played. This time is deducted from the official match clock.',
      c_val_i: 'Error on fixed positions not used for training. The target is a simple material evaluation; measures generalization of that criterion, not full chess strength.',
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
        <li><strong>Configurable output:</strong> 1 <code>tanh</code> or <code>sigmoid</code> neuron; sigmoid is mapped back to <code>[-1, +1]</code> for position evaluation.</li>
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
        <li><code>Sigmoid</code>: bounded in <code>[0, 1]</code> and may saturate at extremes; initialization and depth affect its gradients.</li>
        <li><code>SiLU</code>: smooth <code>x·sigmoid(x)</code> transition that preserves some negative signal; costs more than ReLU.</li>
        <li><code>GELU</code>: smoothly weights inputs; this engine uses the tanh approximation, which costs more than ReLU.</li>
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
      idx_c1_p: '为每个参赛网络配置隐藏层、神经元数量、隐藏层激活函数（ReLU、Leaky ReLU、Tanh、Sigmoid、SiLU、GELU）、输出激活函数（Tanh 或 Sigmoid）、初始化器（He、Xavier）和优化器（SGD、Momentum、Adam）。',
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
      t_report_button: '查看报告',
      t_report_title: '完整比赛报告',
      t_report_copy: '复制报告',
      t_report_close: '关闭',
      t_report_copied: '报告已复制到剪贴板。',
      t_report_copy_failed: '无法自动复制。报告已选中，请按 Ctrl+C 复制。',
      t_report_generation_failed: '无法生成报告',
      t_phase_ready: '准备就绪。配置完成后点击“开始比赛”。',
      t_th_comp: '参赛者',
      t_th_arch: '架构 / 参数',
      t_th_g: '胜',
      t_th_e: '和',
      t_th_p: '负',
      t_th_pts: '积分',
      t_th_train: '训练',
      t_th_eff: '效率',
      t_th_score: '实验得分',
      t_chart_title: '每轮综合表现',
      t_chart_label: '图表',
      t_opt_score: '加权实验得分',
      t_opt_chess: '官方象棋积分',
      t_opt_train: '每轮训练时间',
      t_opt_loss: '每轮训练误差',
      t_opt_think: '每步平均思考时间',
      t_opt_val: '子力验证误差',
      t_chart_info: '加权实验得分结合棋力表现与训练效率，仅供参考，不决定胜者。比赛按官方象棋积分决定；只有积分相同时才以效率打破平局。每局官方计分：胜 1 分、和 0.5 分、负 0 分。训练在局间进行，不消耗官方计时。',
      t_global_title: '🔧 全局设置',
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
      t_residual_label: '残差连接',
      t_residual_help: '当相邻隐藏层宽度相同时，将前一层的激活值加到后一层。至少需要一对连续的同宽隐藏层。',
      t_experimental_title: '实验性功能',
      t_quantization_label: 'INT8 量化',
      t_quantization_help: '训练仍使用 Float32 权重，并创建 INT8 推理副本。它可能增加内存、改变走法，且不保证能加速 JavaScript。',
      t_quantization_mode: '量化模式',
      t_quantization_manual: '手动：比赛中切换',
      t_quantization_automatic: '自动：整场比赛使用 INT8',
      t_live_quant_heading: '手动 INT8 量化',
      t_live_quant_activate: '启用 INT8 量化',
      t_live_quant_deactivate: '关闭 INT8 量化',
      t_live_quant_auto: '自动量化',
      t_live_quant_state_float: 'Float32 已启用',
      t_live_quant_state_int8: 'INT8 已启用',
      t_live_quant_pending_enable: 'INT8 将在下一轮（本局及训练结束后）启用。',
      t_live_quant_pending_disable: 'INT8 将在下一轮（本局及训练结束后）停用。',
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
      t_output_act_lbl: '输出激活',
      t_init_lbl: '权重初始化',
      t_lr_lbl: '学习率',
      t_learn_sec: '赛中学习参数',
      t_steps_lbl: '每局更新步数',
      t_replay_lbl: '经验回放容量',
      t_eps_lbl: 'Epsilon 探索率',
      t_mat_lbl: '子力先验权重',
      t_json_sec: '完整 JSON 配置',
      t_json_sub: '此 JSON 包含参赛者的全部独立配置，包括残差连接和实验性量化。您可以粘贴 AI 生成的设计，应用到草稿并保存。',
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
      t_guide_more: '查看更多详情',
      t_guide_req: '为什么是必选项',
      t_guide_depth: '深度与宽度如何影响网络',
      t_guide_json: 'JSON 包含内容及应用方式',
      t_opt_sgd_info: 'SGD（无额外状态矩阵）',
      t_opt_mom_info: 'Momentum（每个参数 1 个额外状态）',
      t_opt_adam_info: 'Adam（每个参数 2 个额外状态）',
      t_title_help: '项目指南与教程',
      t_title_global: '全局设置',
      t_title_net_sum: '架构、参数量与内存占用的预估摘要。',
      t_title_net_val: '验证提示：说明需要修正的值或超出内存的原因。',
      t_title_adv_chess: '象棋积分在加权实验得分中的权重；不改变比赛胜者的判定标准。',
      t_title_adv_eff: '训练效率在加权实验得分中的权重；比赛中仅用于打破平局。',
      t_title_adv_ref: '相当于 50/100 效率的每轮参考秒数。',
      t_title_adv_val: '每轮结束后评估的测试棋盘数量。',
      t_cancel: '取消',
      t_save_global: '保存设置',
      t_help_title: '神经网络锦标赛指南',
      t_help_ok: '知道了',
      t_help_body: `<div class="helpSection"><h3>1. 这个项目是什么？</h3><p>这是一个在浏览器中运行的交互式人工智能实验室，两个神经网络（<strong>Model A</strong> 和 <strong>Model B</strong>）在这里下国际象棋。双方都从零开始，权重随机，没有开局库，完全通过对弈学习。</p></div><div class="helpSection"><h3>2. 每一轮会发生什么？</h3><ul><li><strong>正式对局：</strong>双方每轮交替执白和执黑，使用官方计时器。</li><li><strong>轮间训练：</strong>每局结束后，每个网络通过反向传播训练其经验回放池（<em>replay buffer</em>），不消耗官方计时。</li><li><strong>验证与指标：</strong>记录子力验证误差、训练误差与平均思考时间并更新图表。</li></ul></div><div class="helpSection"><h3>3. 如何配置与实验</h3><ul><li><strong>全局设置 (🔧)：</strong>设置轮数、每位棋手分钟数（支持小数）、内存预算和<em>高级设置</em>。</li><li><strong>A 与 B 设置（名称旁的 🔧）：</strong>选择输入、隐藏层、激活函数、初始化器、优化器和学习率。</li><li><strong>导入 / 导出 JSON：</strong>可复制配置或生成 AI 提示词。</li></ul></div><div class="helpSection"><h3>4. 如何查看结果</h3><ul><li><strong>顶部表格：</strong>胜、和、负、积分、训练时间、效率与总分。</li><li><strong>每轮图表：</strong>6 项实时指标可切换。</li><li><strong>底部日志：</strong>详细记录每轮对局与训练。</li></ul></div><div class="helpSection"><h3>5. 学习建议</h3><p>保持 A 和 B 的其他选项完全相同，只改变一个参数（例如 <code>SGD</code> 对比 <code>Adam</code>），运行 10 轮以上以观察效果。</p></div><div class="helpSection"><h3>6. 关于</h3><p>本项目为<strong>开源项目 (Open Source)</strong>，由 <strong>JohnConnor (Facundo Rinaldi)</strong> 用心开发，旨在让每个人都能学习神经网络的工作原理。</p><div class="helpLinks"><a href="https://github.com/JohnConnorFTR/" target="_blank" rel="noopener noreferrer">GitHub: JohnConnorFTR</a><a href="https://www.linkedin.com/in/facundorinaldi91/" target="_blank" rel="noopener noreferrer">LinkedIn: facundorinaldi91</a><a href="https://www.instagram.com/facundorinaldi91/" target="_blank" rel="noopener noreferrer">Instagram: @facundorinaldi91</a></div></div>`,
      js_rounds_word: '轮',
      js_round_word: '轮',
      js_min_player: '分钟/棋手',
      js_sec_player: '秒/棋手',
      js_per_net: '每个网络',
      js_white: '白方',
      js_black: '黑方',
      js_turn_of: '当前回合：',
      js_inputs: '输入',
      js_waiting_round: '等待第一轮完成',
      js_round_completed: '已完成轮次',
      js_last_round: '上一轮',
      js_rounds_done: '已完成轮数',
      log_new_tournament: '新比赛',
      log_round: '第',
      log_of: '轮 / 共',
      log_has_white: '执白',
      log_white_won: '白方胜',
      log_black_won: '黑方胜',
      log_draw: '和棋',
      log_moves: '步',
      log_think: '思考时间',
      log_train: '训练',
      log_pos_in_mem: '内存',
      log_positions: '局面',
      log_train_err: '训练误差',
      log_quantized_turns: 'INT8 模式回合数',
      log_val_mat: '子力验证',
      log_chess_score: '象棋比分',
      log_exp_score: '实验得分',
      log_post_train: '轮后训练',
      log_updating: '正在用对局经验更新网络。官方计时器保持暂停。',
      log_round_done: '已完成',
      log_finished: '比赛结束',
      log_stopped: '比赛已停止',
      log_winner_exp: '比赛胜者（象棋优先）',
      log_winner_chess: '象棋胜者',
      log_tie: '平局',
      c_score_i: '仅供参考的实验指标：按配置权重结合棋力表现与训练效率，不决定胜者。比赛按官方象棋积分决定，效率仅用于打破平局。',
      c_chess_i: '无加成的纯象棋积分：胜 1 分，和 0.5 分，负 0 分。不受训练速度影响。',
      c_train_i: '构建 TD(lambda) 目标、添加经验并执行梯度更新的实际时间。在对局后进行，不消耗官方计时。',
      c_loss_i: '该轮更新所用样本的平均绝对误差。越低代表对目标拟合越好，不一定代表走法更强。',
      c_think_i: '每个网络在自己回合消耗的总时间除以所走步数。此时间会从官方对局时钟中扣除。',
      c_val_i: '未用于训练的固定局面上的误差。目标是简单的子力评估；衡量该标准的泛化能力，而非完整棋力。',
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
        <li><strong>可配置输出：</strong>1 个 <code>tanh</code> 或 <code>sigmoid</code> 神经元；sigmoid 会映射回 <code>[-1, +1]</code> 以评估局面。</li>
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
        <li><code>Sigmoid</code>：输出在 <code>[0, 1]</code>，极端输入下可能饱和；初始化和网络深度会影响梯度。</li>
        <li><code>SiLU</code>：平滑的 <code>x·sigmoid(x)</code>，保留部分负信号；计算成本高于 ReLU。</li>
        <li><code>GELU</code>：平滑地调整输入权重；本程序使用 tanh 近似，计算成本高于 ReLU。</li>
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
      idx_c1_p: 'Настраивайте скрытые слои, число нейронов, активации скрытых слоёв (ReLU, Leaky ReLU, Tanh, Sigmoid, SiLU, GELU), активацию выхода (Tanh или Sigmoid), инициализаторы (He, Xavier) и оптимизаторы (SGD, Momentum, Adam) для каждого участника.',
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
      t_report_button: 'Показать отчёт',
      t_report_title: 'Полный отчёт турнира',
      t_report_copy: 'Копировать отчёт',
      t_report_close: 'Закрыть',
      t_report_copied: 'Отчёт скопирован в буфер обмена.',
      t_report_copy_failed: 'Не удалось скопировать автоматически. Отчёт выделен; нажмите Ctrl+C.',
      t_report_generation_failed: 'Не удалось сформировать отчёт',
      t_phase_ready: 'Готово. Настройте и нажмите «Начать турнир».',
      t_th_comp: 'Участник',
      t_th_arch: 'Архитектура / параметры',
      t_th_g: 'В',
      t_th_e: 'Н',
      t_th_p: 'П',
      t_th_pts: 'Очки',
      t_th_train: 'Обучение',
      t_th_eff: 'Эффект.',
      t_th_score: 'Эксперим. оценка',
      t_chart_title: 'Результативность по раундам',
      t_chart_label: 'График',
      t_opt_score: 'Взвешенная эксперим. оценка',
      t_opt_chess: 'Официальные очки',
      t_opt_train: 'Время обучения за раунд',
      t_opt_loss: 'Ошибка обучения за раунд',
      t_opt_think: 'Среднее время на ход',
      t_opt_val: 'Ошибка материальной валидации',
      t_chart_info: 'Взвешенная экспериментальная оценка объединяет шахматный результат и эффективность обучения; она справочная и не определяет победителя. Победитель турнира определяется по официальным шахматным очкам, эффективность используется только при равенстве. Победа — 1, ничья — 0.5, поражение — 0. Обучение проходит между партиями и не тратит время на часах.',
      t_global_title: '🔧 Глобальные настройки',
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
      t_residual_label: 'Остаточные связи',
      t_residual_help: 'Складывает активацию предыдущего скрытого слоя со следующим, если их ширина совпадает. Нужна хотя бы одна пара соседних слоёв одинаковой ширины.',
      t_experimental_title: 'Экспериментальные функции',
      t_quantization_label: 'Квантование INT8',
      t_quantization_help: 'Для обучения сохраняются веса Float32, а для вывода создаётся копия INT8. Это может увеличить расход памяти, изменить выбор ходов и не гарантирует ускорения JavaScript.',
      t_quantization_mode: 'Режим квантования',
      t_quantization_manual: 'Вручную: переключать во время турнира',
      t_quantization_automatic: 'Автоматически: INT8 на протяжении всего турнира',
      t_live_quant_heading: 'Ручное квантование INT8',
      t_live_quant_activate: 'Включить квантование INT8',
      t_live_quant_deactivate: 'Отключить квантование INT8',
      t_live_quant_auto: 'Автоматическое квантование',
      t_live_quant_state_float: 'Активен Float32',
      t_live_quant_state_int8: 'Активен INT8',
      t_live_quant_pending_enable: 'INT8 включится в следующем раунде, после текущей партии и обучения.',
      t_live_quant_pending_disable: 'INT8 выключится в следующем раунде, после текущей партии и обучения.',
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
      t_output_act_lbl: 'Активация выхода',
      t_init_lbl: 'Инициализация весов',
      t_lr_lbl: 'Скорость обучения',
      t_learn_sec: 'Обучение в турнире',
      t_steps_lbl: 'Обновлений за партию',
      t_replay_lbl: 'Ёмкость буфера опыта',
      t_eps_lbl: 'Исследование epsilon',
      t_mat_lbl: 'Вес материального приора',
      t_json_sec: 'Полная настройка JSON',
      t_json_sub: 'Этот JSON содержит все индивидуальные настройки участника, включая остаточные связи и экспериментальное квантование. Вы можете вставить конфиг от ИИ, применить к черновику и сохранить.',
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
      t_guide_more: 'Подробнее',
      t_guide_req: 'Почему это обязательно',
      t_guide_depth: 'Как влияют глубина и ширина',
      t_guide_json: 'Что внутри JSON и как применить',
      t_opt_sgd_info: 'SGD (без доп. матриц состояния)',
      t_opt_mom_info: 'Momentum (1 доп. буфер на параметр)',
      t_opt_adam_info: 'Adam (2 доп. буфера на параметр)',
      t_title_help: 'Руководство и обучение по проекту',
      t_title_global: 'Глобальные настройки',
      t_title_net_sum: 'Оценка архитектуры, числа параметров и расхода памяти.',
      t_title_net_val: 'Сообщения проверки: что исправить или почему превышен бюджет ОЗУ.',
      t_title_adv_chess: 'Вес шахматных очков во взвешенной экспериментальной оценке; не меняет критерий победы.',
      t_title_adv_eff: 'Вес эффективности во взвешенной экспериментальной оценке; в турнире используется только при равенстве очков.',
      t_title_adv_ref: 'Секунд за раунд, соответствующих 50/100 эффективности.',
      t_title_adv_val: 'Число тестовых позиций после каждого раунда.',
      t_cancel: 'Отмена',
      t_save_global: 'Сохранить настройки',
      t_help_title: 'Руководство по турниру нейросетей',
      t_help_ok: 'Понятно',
      t_help_body: `<div class="helpSection"><h3>1. О чём этот проект?</h3><p>Интерактивная ИИ-лаборатория в браузере, где две нейросети (<strong>Model A</strong> и <strong>Model B</strong>) играют в шахматы. Обе начинают с нуля со случайными весами и без дебютных книг.</p></div><div class="helpSection"><h3>2. Что происходит в каждом раунде?</h3><ul><li><strong>Официальная партия:</strong> сети чередуют белый и чёрный цвета с контролем времени.</li><li><strong>Обучение между раундами:</strong> после партии каждая сеть обучается на <em>replay buffer</em> методом обратного распространения ошибки без расхода часов.</li><li><strong>Валидация и метрики:</strong> измеряются ошибка валидации, ошибка обучения и среднее время хода.</li></ul></div><div class="helpSection"><h3>3. Настройка и эксперименты</h3><ul><li><strong>Глобальные настройки (🔧):</strong> раунды, минуты на игрока (с десятичными), бюджет ОЗУ и <em>Расширенные настройки</em>.</li><li><strong>Настройки A и B (🔧 рядом с именем):</strong> входы, скрытые слои, активация, инициализация, оптимизатор и скорость обучения.</li><li><strong>Импорт / Экспорт JSON:</strong> копирование конфигураций и генерация промпта для ИИ.</li></ul></div><div class="helpSection"><h3>4. Как читать результаты</h3><ul><li><strong>Верхняя таблица:</strong> победы, ничьи, поражения, очки, обучение, эффективность и итоговый рейтинг.</li><li><strong>График по раундам:</strong> 6 метрик в реальном времени.</li><li><strong>Нижний журнал:</strong> подробный отчёт по каждому раунду.</li></ul></div><div class="helpSection"><h3>5. Советы</h3><p>Оставьте все параметры A и B одинаковыми, кроме одного (например, <code>SGD</code> против <code>Adam</code>), чтобы увидеть его влияние за 10+ раундов.</p></div><div class="helpSection"><h3>6. О проекте</h3><p>Проект с открытым исходным кодом (<strong>Open Source</strong>), создан с любовью <strong>JohnConnor (Facundo Rinaldi)</strong>, чтобы каждый мог понять работу нейросетей.</p><div class="helpLinks"><a href="https://github.com/JohnConnorFTR/" target="_blank" rel="noopener noreferrer">GitHub: JohnConnorFTR</a><a href="https://www.linkedin.com/in/facundorinaldi91/" target="_blank" rel="noopener noreferrer">LinkedIn: facundorinaldi91</a><a href="https://www.instagram.com/facundorinaldi91/" target="_blank" rel="noopener noreferrer">Instagram: @facundorinaldi91</a></div></div>`,
      js_rounds_word: 'раундов',
      js_round_word: 'раунд',
      js_min_player: 'мин/игрок',
      js_sec_player: 'с/игрок',
      js_per_net: 'на сеть',
      js_white: 'Белые',
      js_black: 'Чёрные',
      js_turn_of: 'Ход:',
      js_inputs: 'входов',
      js_waiting_round: 'Ожидание завершения первого раунда',
      js_round_completed: 'Завершённый раунд',
      js_last_round: 'Последний раунд',
      js_rounds_done: 'Завершено раундов',
      log_new_tournament: 'Новый турнир',
      log_round: 'Раунд',
      log_of: 'из',
      log_has_white: 'играет белыми',
      log_white_won: 'победа белых',
      log_black_won: 'победа чёрных',
      log_draw: 'ничья',
      log_moves: 'ходов',
      log_think: 'время',
      log_train: 'Обучение',
      log_pos_in_mem: 'в памяти',
      log_positions: 'позиций',
      log_train_err: 'Ошибка обучения',
      log_quantized_turns: 'Ходы в режиме INT8',
      log_val_mat: 'мат. валидация',
      log_chess_score: 'Счёт',
      log_exp_score: 'эксперим. рейтинг',
      log_post_train: 'Обучение после раунда',
      log_updating: 'Обновление сетей по накопленному опыту. Часы остановлены.',
      log_round_done: 'завершён',
      log_finished: 'Турнир завершён',
      log_stopped: 'Турнир остановлен',
      log_winner_exp: 'Победитель турнира (сначала шахматы)',
      log_winner_chess: 'Шахматный победитель',
      log_tie: 'Ничья',
      c_score_i: 'Справочная экспериментальная метрика: объединяет шахматный результат и эффективность с заданными весами. Не определяет победителя: сначала сравниваются шахматные очки, эффективность используется только при равенстве.',
      c_chess_i: 'Чистые шахматные очки без бонусов: победа 1, ничья 0.5, поражение 0. Не зависит от скорости обучения.',
      c_train_i: 'Реальное время на расчёт целей TD(lambda), запись опыта и шаги градиента. Проходит после партии и не тратит часы.',
      c_loss_i: 'Средняя абсолютная ошибка примеров в обновлениях этого раунда. Ниже — лучше подгонка к целям, но не обязательно сильнее игра.',
      c_think_i: 'Время, затраченное сетью на свои ходы, делённое на число ходов. Это время вычитается из официальных часов партии.',
      c_val_i: 'Ошибка на фиксированных позициях, не участвующих в обучении. Измеряет обобщение простого материального критерия.',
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
        <li><strong>Настраиваемый выход:</strong> 1 нейрон <code>tanh</code> или <code>sigmoid</code>; sigmoid преобразуется обратно в <code>[-1, +1]</code> для оценки позиции.</li>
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
        <li><code>Sigmoid</code>: выход в <code>[0, 1]</code>, может насыщаться на краях; инициализация и глубина влияют на градиенты.</li>
        <li><code>SiLU</code>: плавная функция <code>x·sigmoid(x)</code>, сохраняющая часть отрицательного сигнала; вычислительно дороже ReLU.</li>
        <li><code>GELU</code>: плавно взвешивает входы; здесь используется tanh-аппроксимация, вычислительно дороже ReLU.</li>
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
      idx_c1_p: 'Konfiguriere versteckte Schichten, Neuronen, Aktivierungen (ReLU, Leaky ReLU, Tanh, Sigmoid, SiLU, GELU), die Ausgabeaktivierung (Tanh oder Sigmoid), Initialisierer (He, Xavier) und Optimierer (SGD, Momentum, Adam).',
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
      t_report_button: 'Bericht ansehen',
      t_report_title: 'Vollständiger Turnierbericht',
      t_report_copy: 'Bericht kopieren',
      t_report_close: 'Schließen',
      t_report_copied: 'Bericht in die Zwischenablage kopiert.',
      t_report_copy_failed: 'Automatisches Kopieren fehlgeschlagen. Bericht ist markiert; mit Strg+C kopieren.',
      t_report_generation_failed: 'Bericht konnte nicht erstellt werden',
      t_phase_ready: 'Bereit. Konfigurieren und auf „Turnier starten“ klicken.',
      t_th_comp: 'Teilnehmer',
      t_th_arch: 'Architektur / Parameter',
      t_th_g: 'S',
      t_th_e: 'U',
      t_th_p: 'N',
      t_th_pts: 'Pkt',
      t_th_train: 'Training',
      t_th_eff: 'Effizienz',
      t_th_score: 'Experimentelle Punktzahl',
      t_chart_title: 'Wettbewerbsleistung pro Runde',
      t_chart_label: 'Diagramm',
      t_opt_score: 'Gewichtete experimentelle Punktzahl',
      t_opt_chess: 'Offizielle Schachpunkte',
      t_opt_train: 'Trainingszeit pro Runde',
      t_opt_loss: 'Trainingsfehler pro Runde',
      t_opt_think: 'Durchschnittliche Zeit pro Zug',
      t_opt_val: 'Materialvalidierungsfehler',
      t_chart_info: 'Die gewichtete experimentelle Punktzahl kombiniert Schachleistung und Trainingseffizienz; sie dient nur zur Information und bestimmt nicht den Sieger. Der Turniersieger wird nach offiziellen Schachpunkten bestimmt; Effizienz entscheidet nur bei Gleichstand. Sieg 1, Remis 0,5, Niederlage 0. Das Training findet zwischen den Partien statt und verbraucht keine Bedenkzeit.',
      t_global_title: '🔧 Globale Einstellungen',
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
      t_residual_label: 'Residualverbindungen',
      t_residual_help: 'Addiert die Aktivierung der vorherigen verborgenen Schicht zur nächsten, wenn beide gleich breit sind. Mindestens ein benachbartes Paar gleicher Breite ist erforderlich.',
      t_experimental_title: 'Experimentell',
      t_quantization_label: 'INT8-Quantisierung',
      t_quantization_help: 'Zum Training bleiben Float32-Gewichte erhalten; für die Inferenz wird eine INT8-Kopie erstellt. Das kann mehr Speicher benötigen, die Zugauswahl verändern und beschleunigt JavaScript nicht garantiert.',
      t_quantization_mode: 'Quantisierungsmodus',
      t_quantization_manual: 'Manuell: während des Turniers umschalten',
      t_quantization_automatic: 'Automatisch: INT8 während des gesamten Turniers',
      t_live_quant_heading: 'Manuelle INT8-Quantisierung',
      t_live_quant_activate: 'INT8-Quantisierung aktivieren',
      t_live_quant_deactivate: 'INT8-Quantisierung deaktivieren',
      t_live_quant_auto: 'Automatische Quantisierung',
      t_live_quant_state_float: 'Float32 aktiv',
      t_live_quant_state_int8: 'INT8 aktiv',
      t_live_quant_pending_enable: 'INT8 wird in der nächsten Runde nach Partie und Training aktiviert.',
      t_live_quant_pending_disable: 'INT8 wird in der nächsten Runde nach Partie und Training deaktiviert.',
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
      t_output_act_lbl: 'Ausgabeaktivierung',
      t_init_lbl: 'Gewichtsinitialisierung',
      t_lr_lbl: 'Lernrate',
      t_learn_sec: 'Lernen im Turnier',
      t_steps_lbl: 'Updates pro Partie',
      t_replay_lbl: 'Replay-Buffer-Kapazität',
      t_eps_lbl: 'Epsilon-Exploration',
      t_mat_lbl: 'Material-Prior-Gewicht',
      t_json_sec: 'Vollständige JSON-Konfiguration',
      t_json_sub: 'Dieses JSON enthält die gesamte Einzelkonfiguration einschließlich Residualverbindungen und experimenteller Quantisierung. Füge ein KI-Design ein, wende es auf den Entwurf an und speichere.',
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
      t_guide_more: 'Weitere Details',
      t_guide_req: 'Warum es erforderlich ist',
      t_guide_depth: 'Wie Tiefe und Breite wirken',
      t_guide_json: 'Was das JSON enthält und wie man es anwendet',
      t_opt_sgd_info: 'SGD (keine extra Zustandsmatrizen)',
      t_opt_mom_info: 'Momentum (1 extra Zustand pro Parameter)',
      t_opt_adam_info: 'Adam (2 extra Zustände pro Parameter)',
      t_title_help: 'Projekt-Leitfaden und Tutorial',
      t_title_global: 'Globale Einstellungen',
      t_title_net_sum: 'Geschätzte Übersicht zu Architektur, Parametern und Speicherverbrauch.',
      t_title_net_val: 'Validierungshinweise zu Korrekturen oder Speicherüberschreitung.',
      t_title_adv_chess: 'Gewicht der Schachpunkte in der gewichteten experimentellen Punktzahl; ändert nicht das Siegerkriterium.',
      t_title_adv_eff: 'Gewicht der Trainingseffizienz in der gewichteten experimentellen Punktzahl; im Turnier entscheidet sie nur bei Gleichstand.',
      t_title_adv_ref: 'Sekunden pro Runde für 50/100 Effizienz.',
      t_title_adv_val: 'Anzahl der Testbretter nach jeder Runde.',
      t_cancel: 'Abbrechen',
      t_save_global: 'Einstellungen speichern',
      t_help_title: 'Leitfaden zum Neuronalen-Netz-Turnier',
      t_help_ok: 'Verstanden',
      t_help_body: `<div class="helpSection"><h3>1. Worum geht es?</h3><p>Ein interaktives KI-Labor im Browser, in dem zwei neuronale Netze (<strong>Model A</strong> und <strong>Model B</strong>) gegeneinander Schach spielen. Beide starten bei null mit zufälligen Gewichten und ohne Eröffnungsbuch.</p></div><div class="helpSection"><h3>2. Was passiert in jeder Runde?</h3><ul><li><strong>Offizielle Partie:</strong> Weiß und Schwarz wechseln jede Runde mit offizieller Uhr.</li><li><strong>Training zwischen den Runden:</strong> Nach jeder Partie trainiert jedes Netz auf seinem <em>Replay Buffer</em> per Backpropagation ohne Zeitverbrauch.</li><li><strong>Validierung & Metriken:</strong> Materialvalidierungsfehler, Trainingsfehler und Bedenkzeit werden erfasst.</li></ul></div><div class="helpSection"><h3>3. Konfiguration & Experimente</h3><ul><li><strong>Globale Einstellungen (🔧):</strong> Runden, Minuten pro Spieler (Dezimalwerte erlaubt), RAM-Budget und <em>Erweiterte Einstellungen</em>.</li><li><strong>A & B Einstellungen (🔧 neben dem Namen):</strong> Eingänge, versteckte Schichten, Aktivierung, Initialisierer, Optimierer und Lernrate.</li><li><strong>JSON Import / Export:</strong> Konfigurationen teilen oder einen KI-Prompt erzeugen.</li></ul></div><div class="helpSection"><h3>4. Ergebnisse lesen</h3><ul><li><strong>Obere Tabelle:</strong> Siege, Remis, Niederlagen, Punkte, Training, Effizienz und Endpunktzahl.</li><li><strong>Diagramm:</strong> 6 wählbare Live-Metriken.</li><li><strong>Unteres Protokoll:</strong> Detaillierte Rundenübersicht.</li></ul></div><div class="helpSection"><h3>5. Lerntipps</h3><p>Lasse alle Optionen zwischen A und B gleich bis auf eine (z. B. <code>SGD</code> vs <code>Adam</code>), um den Effekt über 10+ Runden zu isolieren.</p></div><div class="helpSection"><h3>6. Über das Projekt</h3><p>Dieses Projekt ist <strong>Open Source</strong> und wurde mit Liebe von <strong>JohnConnor (Facundo Rinaldi)</strong> entwickelt, damit jeder neuronale Netze verstehen kann.</p><div class="helpLinks"><a href="https://github.com/JohnConnorFTR/" target="_blank" rel="noopener noreferrer">GitHub: JohnConnorFTR</a><a href="https://www.linkedin.com/in/facundorinaldi91/" target="_blank" rel="noopener noreferrer">LinkedIn: facundorinaldi91</a><a href="https://www.instagram.com/facundorinaldi91/" target="_blank" rel="noopener noreferrer">Instagram: @facundorinaldi91</a></div></div>`,
      js_rounds_word: 'Runden',
      js_round_word: 'Runde',
      js_min_player: 'Min/Spieler',
      js_sec_player: 's/Spieler',
      js_per_net: 'pro Netz',
      js_white: 'Weiß',
      js_black: 'Schwarz',
      js_turn_of: 'Am Zug:',
      js_inputs: 'Eingänge',
      js_waiting_round: 'Warte auf die erste abgeschlossene Runde',
      js_round_completed: 'Abgeschlossene Runde',
      js_last_round: 'Letzte Runde',
      js_rounds_done: 'Abgeschlossene Runden',
      log_new_tournament: 'Neues Turnier',
      log_round: 'Runde',
      log_of: 'von',
      log_has_white: 'spielt Weiß',
      log_white_won: 'Weiß gewinnt',
      log_black_won: 'Schwarz gewinnt',
      log_draw: 'Remis',
      log_moves: 'Züge',
      log_think: 'Bedenkzeit',
      log_train: 'Training',
      log_pos_in_mem: 'im Speicher',
      log_positions: 'Positionen',
      log_train_err: 'Trainingsfehler',
      log_quantized_turns: 'Züge im INT8-Modus',
      log_val_mat: 'Materialvalidierung',
      log_chess_score: 'Schachstand',
      log_exp_score: 'Gesamtpunkte',
      log_post_train: 'Training nach Runde',
      log_updating: 'Netze werden mit Erfahrungen aktualisiert. Uhren bleiben angehalten.',
      log_round_done: 'abgeschlossen',
      log_finished: 'Turnier beendet',
      log_stopped: 'Turnier gestoppt',
      log_winner_exp: 'Turniersieger (Schach zuerst)',
      log_winner_chess: 'Schachsieger',
      log_tie: 'Unentschieden',
      c_score_i: 'Informative experimentelle Kennzahl: kombiniert Schachleistung und Trainingseffizienz mit den eingestellten Gewichten. Sie bestimmt nicht den Sieger; Schachpunkte entscheiden, Effizienz nur bei Gleichstand.',
      c_chess_i: 'Reine Schachpunkte ohne Boni: Sieg 1, Remis 0,5, Niederlage 0. Wird nicht durch Trainingsgeschwindigkeit beeinflusst.',
      c_train_i: 'Tatsächliche Zeit für TD(lambda)-Ziele, Replay-Speicherung und Gradienten-Updates. Findet nach der Partie ohne Uhrverbrauch statt.',
      c_loss_i: 'Mittlerer absoluter Fehler der Trainingsbeispiele dieser Runde. Niedriger bedeutet bessere Anpassung an Ziele, nicht zwingend stärkere Züge.',
      c_think_i: 'Zeit, die jedes Netz für seine Züge verbraucht hat, geteilt durch die Zugzahl. Diese Zeit wird von der offiziellen Uhr abgezogen.',
      c_val_i: 'Fehler auf festen Positionen außerhalb des Trainings. Misst die Generalisierung des einfachen Materialkriteriums.',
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
        <li><strong>Konfigurierbarer Ausgang:</strong> 1 <code>tanh</code>- oder <code>sigmoid</code>-Neuron; sigmoid wird für die Stellungsbewertung zurück auf <code>[-1, +1]</code> abgebildet.</li>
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
        <li><code>Sigmoid</code>: Ausgang in <code>[0, 1]</code>, kann an den Rändern sättigen; Initialisierung und Tiefe beeinflussen die Gradienten.</li>
        <li><code>SiLU</code>: glatter Übergang <code>x·sigmoid(x)</code>, der einen Teil negativer Signale erhält; rechenintensiver als ReLU.</li>
        <li><code>GELU</code>: gewichtet Eingaben weich; diese Implementierung nutzt die tanh-Approximation und benötigt mehr Rechenaufwand als ReLU.</li>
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
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
      const key = el.getAttribute('data-i18n-title');
      if (map[key] !== undefined) el.title = map[key];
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

  window.NNT_GUIDES = {
    es: {
      activation: {
        title: 'Función no lineal aplicada después de cada capa oculta.',
        paragraphs: [
          '<strong>ReLU:</strong> devuelve cero para entradas negativas y conserva las positivas. Es rápida; neuronas que quedan siempre en la zona negativa pueden dejar de aprender.',
          '<strong>Leaky ReLU:</strong> como ReLU, pero deja pasar una pequeña pendiente para valores negativos. Reduce el riesgo de neuronas muertas, aunque esa pendiente fija puede no ser ideal para todos los datos.',
          '<strong>Tanh:</strong> comprime las activaciones entre −1 y +1 y las centra alrededor de cero. Cuando se satura cerca de los extremos, los gradientes se vuelven pequeños y el aprendizaje puede ralentizarse.',
          '<strong>Sigmoid:</strong> comprime las activaciones de forma suave y las mantiene acotadas entre 0 y 1, lo que puede ayudar a limitar su escala; sin embargo, no está centrada en cero y, con entradas extremas, puede saturarse, debilitar los gradientes y ralentizar el aprendizaje.',
          '<strong>SiLU:</strong> calcula x·Sigmoid(x): multiplica la entrada por su sigmoide y atenúa suavemente los valores negativos, en vez de cortarlos de golpe como ReLU. <strong>Ventaja:</strong> mantiene una respuesta suave y gradientes en parte de la zona negativa. <strong>Desventajas:</strong> requiere más cálculo que ReLU y no garantiza mejores resultados. <strong>Conviene probarla</strong> si buscás esa transición suave y el tiempo de cálculo alcanza; <strong>no conviene priorizarla</strong> si necesitás máxima velocidad o si pruebas comparables no muestran una mejora frente a ReLU o Leaky ReLU.',
          '<strong>GELU:</strong> pondera cada entrada con una curva suave que atenúa gradualmente los valores negativos, en lugar de cortarlos bruscamente; este motor usa la aproximación tanh de GELU. <strong>Ventaja:</strong> permite transiciones graduales y puede conservar información negativa. <strong>Desventajas:</strong> requiere más cálculo que ReLU y no garantiza mejores resultados. <strong>Conviene probarla</strong> si esa respuesta suave ayuda en pruebas comparables y hay margen de tiempo; <strong>no conviene priorizarla</strong> si el reloj es ajustado o no mejora el rendimiento frente a alternativas más rápidas.',
          'Esta opción afecta solo a las capas ocultas y no cambia el número de parámetros. La activación de salida se configura por separado como Tanh o Sigmoid; la salida Sigmoid se transforma al rango firmado de evaluación y no representa una probabilidad de ganar.'
        ]
      }
    },
    en: {
      name: {
        title: 'Visible name of the competitor. Does not change architecture, weights, learning, or playing strength.',
        paragraphs: [
          'Identifies this network in the table, clocks, chart, and reports. It is a label, not a neural parameter.',
          'Changing it only changes the displayed text. It does not increase or reduce capacity, memory, speed, or accuracy.'
        ]
      },
      optimizer: {
        title: 'Algorithm that updates weights and biases during training.',
        paragraphs: [
          '<strong>SGD:</strong> applies the gradient directly. It is simple and uses less memory, though updates can be noisier and need more tuning.',
          '<strong>SGD + Momentum:</strong> accumulates part of the previous gradient direction. It can speed up progress in consistent directions and smooth oscillations; it adds one state per parameter and can overshoot if momentum is excessive.',
          '<strong>Adam:</strong> adapts update magnitude per parameter using averages of gradients and squared gradients. It is often practical early on and tolerates different scales; it requires two extra states per parameter, more memory, and more compute.',
          'Changing the optimizer changes how the same weights are updated. It does not add layers or neurons. SGD uses 1 parameter memory block; Momentum uses 2; Adam uses 3.'
        ]
      },
      activation: {
        title: 'Non-linear function applied after each hidden layer.',
        paragraphs: [
          '<strong>ReLU:</strong> returns zero for negative inputs and keeps positive ones. It is fast and usually trains deep networks well; neurons stuck in the negative zone can stop learning.',
          '<strong>Leaky ReLU:</strong> like ReLU, but lets a small slope pass for negative values. It reduces the risk of dead neurons; it introduces a fixed slope that may not suit all data.',
          '<strong>Tanh:</strong> squashes activations between −1 and +1 and centers them around zero. It can produce bounded representations; when it saturates near −1 or +1, gradients become small and learning can slow down.',
          '<strong>Sigmoid:</strong> smoothly bounds activations between 0 and 1, which can help limit their scale; however, it is not zero-centered and can saturate on extreme inputs, weakening gradients and slowing learning.',
          '<strong>SiLU:</strong> computes x·Sigmoid(x), scaling each input smoothly so negative values are attenuated rather than abruptly cut off as with ReLU. <strong>Advantage:</strong> it has a smooth response and retains gradients through part of the negative range. <strong>Drawbacks:</strong> it costs more to compute than ReLU and does not guarantee better results. <strong>Try it</strong> when that smooth transition is useful and there is time for the extra computation; <strong>do not prioritize it</strong> when maximum speed matters or comparable tests show no improvement over ReLU or Leaky ReLU.',
          '<strong>GELU:</strong> smoothly weights each input, gradually attenuating negative values instead of cutting them off abruptly; this engine uses GELU’s tanh approximation. <strong>Advantage:</strong> it allows gradual transitions and can preserve negative information. <strong>Drawbacks:</strong> it costs more to compute than ReLU and does not guarantee better results. <strong>Try it</strong> when comparable tests show a benefit and there is enough time; <strong>do not prioritize it</strong> with a tight clock or when faster alternatives perform just as well.',
          'Changing it does not modify the parameter count, but it changes how the network represents relationships. The single output can use tanh or sigmoid; sigmoid values are mapped to the signed evaluation range.'
        ]
      },
      outputActivation: {
        title: 'Non-linear function applied to the single output neuron, which estimates a position value.',
        paragraphs: [
          '<strong>Tanh:</strong> directly returns an evaluation from −1 to +1, the signed range used by the training targets.',
          '<strong>Sigmoid:</strong> returns a value from 0 to 1; the engine maps it to the signed evaluation <code>2p − 1</code> for play and training.',
          'The sigmoid output is not a win probability. Both options evaluate positions in the same range; they differ in function shape and how gradients flow during learning. Output activation is configured independently from hidden activations.'
        ]
      },
      initializer: {
        title: 'Method that assigns initial random weight values when creating the network.',
        paragraphs: [
          '<strong>He:</strong> scales spread by the size of the previous layer. It is a common choice for ReLU, Leaky ReLU, and similar smooth activations such as SiLU and GELU; the right pairing depends on the network.',
          '<strong>Xavier/Glorot:</strong> balances the initial variance using both layer widths and is a natural choice for activations like tanh or sigmoid.',
          'Initialization only acts when weights are created. Changing it does not change layers or parameters, but it changes the starting point of learning. It is not re-applied between rounds: the network keeps its weights during the tournament.'
        ]
      },
      learningRate: {
        title: 'Step size with which the optimizer modifies each weight and bias.',
        paragraphs: [
          'Increasing it produces larger changes and can speed up initial learning, but raises the risk of overshooting good solutions, oscillating, or diverging.',
          'Lowering it produces smaller, more stable changes, but can make learning too slow or prevent enough progress in the available rounds.',
          'It is not the number of updates: that is configured separately in "Updates per game". Compare values across different scales rather than assuming larger is better.'
        ]
      },
      momentum: {
        title: 'Momentum factor for SGD + Momentum; controls how much the accumulated direction of previous gradients influences updates.',
        paragraphs: [
          'Near zero it behaves more like SGD: it responds mainly to the current gradient and has less inertia.',
          'Higher values smooth noise and can speed up sustained progress, but also retain more momentum and may overshoot a useful region or oscillate.',
          'Only used when the optimizer is Momentum. It is not the same as learning rate: momentum accumulates direction; learning rate scales the final step size.'
        ]
      },
      beta1: {
        title: 'Adam β1: how much of the moving average of the gradient (first moment) is retained.',
        paragraphs: [
          'A higher value smooths variations more and gives more weight to history; it may respond more slowly to recent changes.',
          'A lower value reacts more to the current gradient, though it can be noisier.',
          'Only applies with Adam. It does not increase network capacity: it modifies optimizer adaptation.'
        ]
      },
      beta2: {
        title: 'Adam β2: how much of the moving average of squared gradients (second moment) is retained.',
        paragraphs: [
          'A high value produces a smoother, more persistent scale estimate, but takes longer to adapt to sudden changes.',
          'A lower value adapts more quickly, though the estimated scale may vary more.',
          'Only applies with Adam. Together with β1 it determines how Adam adapts steps for each parameter.'
        ]
      },
      adamEpsilon: {
        title: 'Small constant added to Adam denominator to avoid unstable divisions.',
        paragraphs: [
          'A slightly larger value provides numerical protection and reduces the effect of very small denominators, though if too large it can dampen Adam adaptation.',
          'A smaller value preserves adaptation better when gradients are tiny, but offers less protection against numerical issues.',
          'Only used with Adam. Should not be confused with exploration epsilon, which controls random moves.'
        ]
      },
      trainSteps: {
        title: 'Number of replay samples used to update the network after each game.',
        paragraphs: [
          'Increasing updates gives more opportunities to learn from recent and accumulated experiences, but consumes more training time and can overfit the available replay.',
          'Reducing them speeds up the tournament and limits compute cost, though the network may take little advantage of the games it just played.',
          'One update is one training step on a sampled experience; it is not equivalent to one move or a full epoch over the entire replay.'
        ]
      },
      replayCapacity: {
        title: 'Maximum number of experiences retained by this network replay buffer.',
        paragraphs: [
          'Increasing it keeps more positions from earlier games and improves the variety of available examples, but uses more memory and can retain old experiences that no longer represent the current policy.',
          'Reducing it uses less memory and prioritizes recent experiences, but forgets the past sooner and can make learning oscillate between games.',
          'When capacity is exceeded, the oldest experiences are discarded. Each competitor has its own replay buffer.'
        ]
      },
      gamma: {
        title: 'Discount factor γ: how much future reward weighs when building learning targets.',
        paragraphs: [
          'Near 1 preserves more influence from distant outcomes, which matters when a decision pays off many moves later; it can also propagate more uncertain targets.',
          'Lower values prioritize nearby consequences and reduce the influence of distant outcomes, though they can lose information about long-term plans.',
          'It is not the learning rate. γ modifies the target the network tries to predict; learning rate modifies how much weights change to approach that target.'
        ]
      },
      lambda: {
        title: 'TD λ: blends short-horizon learning targets with returns that propagate final-outcome information.',
        paragraphs: [
          'A lower λ gives more weight to one-step TD targets: it tends to be more local and less dependent on long returns, but credits distant outcomes worse.',
          'A higher λ propagates more sequence information to earlier positions and can improve credit assignment, though it also transmits more outcome variability.',
          'This implementation uses a simplified recursive blend of next values and accumulated return; it is neither a search engine nor a guarantee of stable learning.'
        ]
      },
      epsilon: {
        title: 'Probability of choosing a random legal move instead of evaluating all alternatives with the network.',
        paragraphs: [
          'Increasing it explores more different moves and reduces reliance on a still-immature neural evaluation, but causes more weak moves.',
          'Reducing it makes the network follow its current evaluation more often; if that evaluation is still poor, it may repeat mistakes and explore little.',
          'At 0 there is no random selection from this mechanism. At 1 all decisions are chosen randomly. A random move skips the costly candidate evaluation on that turn.'
        ]
      },
      materialPrior: {
        title: 'Weight of classic material evaluation combined with neural evaluation when scoring each move.',
        paragraphs: [
          'Increasing it makes the network value pawn and piece differences more. It can prevent absurd material sacrifices early on, but also make it greedy and ignore positional compensation.',
          'Reducing it leaves more influence to the network learned evaluation. It can allow less materialistic plans, though if the network has not learned well yet, its evaluations may be unreliable.',
          'It does not change piece values or train a separate function: it changes the blend used by the move selector.'
        ]
      },
      mobility: {
        title: 'Adds 256 mobility signals: maps of squares reachable by each side pieces and their relation to occupants.',
        paragraphs: [
          '<strong>When enabled</strong>, 256 inputs are added and the first dense matrix becomes larger. The network receives explicit activity and square-control signals that it does not have to infer solely from placement.',
          '<strong>Advantage:</strong> can make evaluating space, activity, and restricted pieces easier. <strong>Disadvantage:</strong> increases parameters, memory, and evaluation time; moreover, these maps are an auxiliary representation and do not replace the exact list of legal moves.',
          'Disabling it saves that cost, but the network must learn mobility patterns from piece planes alone.'
        ]
      },
      ruleState: {
        title: 'Adds 14 rule-context signals: check, castling rights, and en passant target.',
        paragraphs: [
          '<strong>When enabled</strong>, the network directly receives rule information that cannot always be deduced from the visible position, especially castling rights and the en passant square.',
          '<strong>Advantage:</strong> reduces ambiguity and can help evaluate tactical positions or vanishing rights. <strong>Disadvantage:</strong> adds 14 inputs and a small cost to the first layer.',
          'Disabling it saves those inputs, but the network loses explicit signals for part of the historical game state.'
        ]
      },
      lastMove: {
        title: 'Adds 128 signals marking the origin and destination squares of the last move.',
        paragraphs: [
          '<strong>When enabled</strong>, two 64-square planes are added: origin and destination of the previous move.',
          '<strong>Advantage:</strong> provides recent context, useful for recognizing responses, newly created threats, or recapture patterns. <strong>Disadvantage:</strong> enlarges the first layer and may be redundant since part of that info is already reflected on the board.',
          'Disabling it makes the network evaluate the current position without an explicit marker of the previous move.'
        ]
      },
      residualConnections: {
        title: 'Adds identity skip connections between consecutive hidden layers when both have the same width.',
        paragraphs: [
          '<strong>What it does:</strong> for a matching pair of hidden layers, the previous layer activation is added to the next layer’s weighted sum and bias, before its activation function: output = activation(dense(input) + input).',
          '<strong>Why it can help:</strong> the identity path lets information and gradients pass across the block without relying only on learned weights. This can make deeper networks easier to optimize and help preserve useful representations, but it does not guarantee stronger play.',
          '<strong>Width requirement:</strong> skips are applied only between adjacent hidden layers with equal neuron counts. The default [128, 64] layers have no compatible pair; [128, 128] does. In [128, 64, 64], only the 64-to-64 pair gets a skip. Unequal widths use the normal dense connection; no projection is added.',
          '<strong>Cost:</strong> identity skips add no trainable weights or optimizer states, so they do not increase the parameter count or estimated memory budget. They add a small amount of computation.'
        ]
      },
      fixedPieces: {
        title: 'Mandatory 768 inputs represent 12 piece types/sides across 64 squares, from the perspective of the player to move. They cannot be removed because they form the basic board description.',
        paragraphs: [
          '<strong>It is the basis of observation:</strong> indicates which piece occupies each square and which side it belongs to. Without this block the MLP would have no board encoding to evaluate.',
          'It cannot be reduced or disabled in this experiment. Mobility, game state, and last move options are added on top of these 768 inputs.'
        ]
      },
      architecture: {
        title: 'Each row is a hidden layer. Increasing neurons widens that layer; adding a row increases depth; removing a row reduces depth.',
        paragraphs: [
          '<strong>Depth:</strong> adding a row incorporates another transformation between layers; removing it makes the network shallower. More depth can represent more complex hierarchical relationships, but makes optimization harder and increases computation path.',
          '<strong>Width:</strong> increasing neurons in a row widens that layer representation. It can capture more patterns, but dense layers connect every neuron to all neurons in the neighboring layer: cost grows roughly as previous neurons × new neurons.',
          '<strong>Reducing:</strong> removing neurons or layers saves memory and speeds up each evaluation, though a network that is too small may fall short (underfitting). A network that is too large can be slow, exhaust the budget, and overfit the few available experiences.',
          'The output is configurable: one tanh or sigmoid neuron. Sigmoid outputs are mapped back to the signed evaluation range; hidden layers and output activation can be configured independently.'
        ]
      },
      json: {
        title: 'Full JSON configuration: name, inputs, layers, activation, initializer, optimizer, and learning hyperparameters. Applying modifies the draft; saving competitor confirms the change.',
        paragraphs: [
          'JSON lets you import or share the entire editable configuration of this network. It does not contain trained weights, game history, or optimizer state.',
          '<strong>Apply JSON</strong> loads values into the modal draft. <strong>Generate JSON</strong> dumps the visible configuration. <strong>Copy JSON</strong> copies it to the clipboard. After applying, you still need to click "Save competitor" to confirm.'
        ]
      }
    },
    zh: {
      name: {
        title: '参赛者显示名称。不改变架构、权重、学习或棋力。',
        paragraphs: [
          '用于在表格、计时器、图表和报告中标识此网络。它只是标签，不是神经参数。',
          '更改它只会改变显示的文字，不会增加或减少容量、内存、速度或精度。'
        ]
      },
      optimizer: {
        title: '训练期间更新权重和偏置的算法。',
        paragraphs: [
          '<strong>SGD：</strong>直接应用梯度。简单且内存占用少，但更新噪声可能更大，需要更多调节。',
          '<strong>SGD + Momentum：</strong>累积部分历史梯度方向。可加速一致方向的前进并平滑震荡；每个参数增加 1 个状态，动量过大可能过冲。',
          '<strong>Adam：</strong>利用梯度均值和梯度平方均值自适应调整每个参数的更新幅度。初期通常实用且能容忍不同尺度；每个参数需要 2 个额外状态、更多内存和计算。',
          '更换优化器只改变相同权重的更新方式，不会增加层或神经元。SGD 占 1 份参数内存；Momentum 占 2 份；Adam 占 3 份。'
        ]
      },
      activation: {
        title: '应用于每个隐藏层后的非线性函数。',
        paragraphs: [
          '<strong>ReLU：</strong>负输入返回 0，保留正输入。速度快，深层网络通常训练良好；但长期处于负区的神经元可能停止学习。',
          '<strong>Leaky ReLU：</strong>类似 ReLU，但对负值保留小斜率。降低神经元死亡风险；引入的固定斜率未必适合所有数据。',
          '<strong>Tanh：</strong>将激活压缩到 −1 到 +1 并以零为中心。可产生有界表示；在 −1 或 +1 附近饱和时梯度变小，学习可能变慢。',
          '<strong>Sigmoid：</strong>平滑地将激活限制在 0 到 1，有助于控制其数值范围；但输出不以零为中心，极端输入会使其饱和、削弱梯度并减慢学习。',
          '<strong>SiLU：</strong>计算 x·Sigmoid(x)，平滑地缩放输入，使负值逐渐减弱而不是像 ReLU 那样突然截断。<strong>优点：</strong>过渡平滑，并在部分负值区域保留梯度。<strong>缺点：</strong>计算成本高于 ReLU，且不保证效果更好。<strong>适合尝试：</strong>需要平滑过渡且有额外计算时间时；如果速度优先，或对照测试没有显示优于 ReLU/Leaky ReLU，则不必优先选择。',
          '<strong>GELU：</strong>用平滑曲线调整输入权重，逐渐减弱负值而不是突然截断；本程序使用 GELU 的 tanh 近似。<strong>优点：</strong>过渡渐进，并可保留部分负值信息。<strong>缺点：</strong>计算成本高于 ReLU，且不保证效果更好。<strong>适合尝试：</strong>对照测试显示收益且时间充足时；时钟紧张或更快的选项效果相当时，不必优先选择。',
          '更改它不会改变参数数量，但会改变网络表达关系的方式。输出可配置为 tanh 或 sigmoid，sigmoid 输出会映射回有符号的局面评估范围。'
        ]
      },
      outputActivation: {
        title: '应用于单个输出神经元的非线性函数，用于估计局面价值。',
        paragraphs: [
          '<strong>Tanh：</strong>直接输出 −1 到 +1 的评估值，与训练目标使用的有符号范围相同。',
          '<strong>Sigmoid：</strong>输出 0 到 1；程序会用 <code>2p − 1</code> 将其转换为有符号评估值，用于对弈和训练。',
          'Sigmoid 输出不代表获胜概率。两种选项都在相同范围内评估局面，区别在于函数形状以及学习时梯度的传播方式。输出激活可独立于隐藏层激活进行设置。'
        ]
      },
      initializer: {
        title: '创建网络时分配初始随机权重的方法。',
        paragraphs: [
          '<strong>He：</strong>按上一层规模缩放方差，常用于 ReLU、Leaky ReLU，以及 SiLU 和 GELU 等类似的平滑激活；合适的搭配取决于网络。',
          '<strong>Xavier/Glorot：</strong>根据层的输入和输出宽度平衡初始方差，通常适合 tanh 或 sigmoid 等激活函数。',
          '初始化仅在创建权重时起作用。更改它不会改变层数或参数量，但会改变学习的起点。轮间不会重新初始化：网络在锦标赛中保留权重。'
        ]
      },
      learningRate: {
        title: '优化器修改每个权重和偏置时的步长。',
        paragraphs: [
          '调高会产生更大变化并可能加快初期学习，但会增加跳过最优解、震荡或发散的风险。',
          '调低会产生更小更稳定的变化，但可能使学习过慢，在有限轮数内进步不足。',
          '它不是更新次数：更新次数在“每局更新步数”中单独设置。应跨尺度对比，不要误以为越大越好。'
        ]
      },
      momentum: {
        title: 'SGD + Momentum 的动量系数；控制历史累积梯度方向的影响程度。',
        paragraphs: [
          '接近 0 时表现更像普通 SGD：主要响应当前梯度，惯性较小。',
          '调高可平滑噪声并加速持续前进，但也会保留更多惯性，可能冲过有效区域或震荡。',
          '仅在选择 Momentum 优化器时生效。不同于学习率：动量累积方向，学习率缩放最终步长。'
        ]
      },
      beta1: {
        title: 'Adam β1：梯度滑动平均（一阶矩）的保留比例。',
        paragraphs: [
          '较高的值更平滑变化并更看重历史，对近期变化响应较慢。',
          '较低的值对当前梯度反应更快，但噪声可能更大。',
          '仅用于 Adam。不增加网络容量，只调整优化器的自适应方式。'
        ]
      },
      beta2: {
        title: 'Adam β2：梯度平方滑动平均（二阶矩）的保留比例。',
        paragraphs: [
          '较高的值产生更平滑持久的尺度估计，但适应剧烈变化较慢。',
          '较低的值适应更快，但估计的尺度波动可能更大。',
          '仅用于 Adam。与 β1 共同决定 Adam 如何自适应每个参数的步长。'
        ]
      },
      adamEpsilon: {
        title: '加到 Adam 分母上的小常数，用于防止不稳定除法。',
        paragraphs: [
          '略大的值可提供数值保护并削弱极小分母的影响，但过大会抑制 Adam 的自适应性。',
          '较小的值在梯度极小时能更好保持自适应性，但数值保护较弱。',
          '仅用于 Adam。不要与控制随机走法的探索率 epsilon 混淆。'
        ]
      },
      trainSteps: {
        title: '每局结束后从经验回放中抽取并用于更新网络的样本步数。',
        paragraphs: [
          '增加更新次数可提供更多从近期与累积经验中学习的机会，但会消耗更多训练时间并可能过拟合现有回放。',
          '减少次数可加快比赛并限制计算开销，但网络对刚下完的对局利用不足。',
          '一次更新是对采样经验的一次训练步，不等同于一步棋或遍历整个回放的一轮 epoch。'
        ]
      },
      replayCapacity: {
        title: '此网络经验回放缓冲区保留的最大经验条数。',
        paragraphs: [
          '调高会保留更多历史对局局面并提升样本多样性，但占用更多内存，且可能保留不再代表当前策略的旧经验。',
          '调低占用更少内存并偏重近期经验，但遗忘更快，可能导致学习在局间震荡。',
          '超出容量时会丢弃最旧的经验。每位参赛者拥有独立的回放缓冲区。'
        ]
      },
      gamma: {
        title: '折扣因子 γ：构建学习目标时远期奖励的权重。',
        paragraphs: [
          '接近 1 会保留远期结果的影响，当决策在多步后才见效时尤为重要；也可能传播更不确定的目标。',
          '较低的值优先考虑近期后果并削弱远期结果影响，但可能丢失长远计划的信息。',
          '它不是学习率。γ 修改网络试图预测的目标；学习率修改权重向该目标逼近的幅度。'
        ]
      },
      lambda: {
        title: 'TD λ：混合短视野 TD 目标与传播终局结果信息的回报。',
        paragraphs: [
          '较低的 λ 更偏重单步 TD 目标：通常更局部且较少依赖长回报，但对远期结果的归因较差。',
          '较高的 λ 会将更多序列信息向早期局面传播，有助于改善信用分配，但也会传递更多结果的波动性。',
          '本实现使用下一状态值与累积回报的简化递归混合；它既不是搜索引擎，也不保证稳定学习。'
        ]
      },
      epsilon: {
        title: '随机选择合法走法而非用网络评估所有候选走法的概率。',
        paragraphs: [
          '调高会探索更多不同走法并减少对尚不成熟网络评估的依赖，但会产生更多弱棋。',
          '调低会使网络更常遵循当前评估；若该评估仍较差，可能重复错误并缺乏探索。',
          '设为 0 时此机制不进行随机选择；设为 1 时全部随机决策。随机走法会在该回合跳过昂贵的候选评估。'
        ]
      },
      materialPrior: {
        title: '评分每步走法时，叠加在神经网络评估上的传统子力价值权重。',
        paragraphs: [
          '调高会使网络更看重兵力与棋子差，可避免初期荒谬弃子，但也可能使其贪吃而忽略局面补偿。',
          '调低会让网络自身学到的评估占更大比重，允许非纯物质的计划；若网络尚未学好，评估可能不可靠。',
          '它不改变棋子分值也不训练单独函数：只改变走法选择器使用的混合比例。'
        ]
      },
      mobility: {
        title: '增加 256 个机动性信号：双方棋子可达格的映射及其与占格棋子的关系。',
        paragraphs: [
          '<strong>启用后</strong>增加 256 个输入，第一层稠密矩阵变大。网络获得显式的活跃度与控制格信号，无需仅从棋子位置推断。',
          '<strong>优点：</strong>有助评估空间、活跃度与受限棋子。<strong>缺点：</strong>增加参数、内存与评估时间；此外这些映射只是辅助表示，不能替代精确的合法走法列表。',
          '关闭可节省该成本，但网络必须仅凭棋子平面自行学习机动性模式。'
        ]
      },
      ruleState: {
        title: '增加 14 个规则上下文信号：将军、王车易位权与吃过路兵目标格。',
        paragraphs: [
          '<strong>启用后</strong>网络直接接收无法仅从可见局面推断的规则信息，尤其是易位权与过路兵目标格。',
          '<strong>优点：</strong>减少歧义，有助评估战术局面或消失的权利。<strong>缺点：</strong>增加 14 个输入及首层微小开销。',
          '关闭可节省这些输入，但网络会失去部分历史对局状态的显式信号。'
        ]
      },
      lastMove: {
        title: '增加 128 个信号，标记上一步棋的起点和终点格。',
        paragraphs: [
          '<strong>启用后</strong>增加两个 64 格平面：上一步的起点与终点。',
          '<strong>优点：</strong>提供近期上下文，有助识别应对、刚产生的威胁或回吃模式。<strong>缺点：</strong>增大首层且可能冗余，因为部分信息已体现在棋盘上。',
          '关闭后网络评估当前局面时不带前一步的显式标记。'
        ]
      },
      residualConnections: {
        title: '当相邻隐藏层宽度相同时，在它们之间添加恒等残差连接。',
        paragraphs: [
          '<strong>作用：</strong>对于宽度匹配的隐藏层，将前一层的激活值加到后一层的加权和与偏置上，再应用激活函数：输出 = 激活函数(稠密变换(输入) + 输入)。',
          '<strong>潜在优点：</strong>恒等路径让信息和梯度不必只依赖学习到的权重即可跨越该层块，有助于优化较深的网络并保留有用表示，但不保证棋力一定提高。',
          '<strong>宽度要求：</strong>仅在相邻且神经元数量相同的隐藏层之间建立连接。默认的 [128, 64] 不兼容；[128, 128] 可以。[128, 64, 64] 只会在最后一对 64 层之间连接。宽度不同仍使用普通稠密连接，不会添加投影层。',
          '<strong>开销：</strong>恒等连接不增加可训练权重或优化器状态，因此不增加参数数量或估算内存，只增加少量计算。'
        ]
      },
      fixedPieces: {
        title: '必选 768 个输入代表当前走子方视角的 12 种棋子类型/阵营 × 64 格。不可移除，因为它们构成棋盘的基本描述。',
        paragraphs: [
          '<strong>这是观测的基础：</strong>指明每格由何种棋子及哪一方占据。没有此模块，MLP 将没有棋盘编码可供评估。',
          '在本实验中无法缩减或关闭。机动性、对局状态和上一步棋选项均累加在这 768 个输入之上。'
        ]
      },
      architecture: {
        title: '每一行是一个隐藏层。增加神经元拓宽该层；添加行增加深度；移除行降低深度。',
        paragraphs: [
          '<strong>深度：</strong>添加一行增加一层变换；移除则使网络更浅。更深可表达更复杂的层级关系，但优化更难且计算路径更长。',
          '<strong>宽度：</strong>增加某行神经元数量扩展该层表示能力，可捕获更多模式，但稠密层将每个神经元与邻层全部神经元相连：成本约按 前层神经元 × 新神经元 增长。',
          '<strong>缩减：</strong>减少神经元或层数可节省内存并加速评估，但过小可能导致欠拟合；过大则可能变慢、耗尽预算并过拟合有限经验。',
          '本实验室的输出是固定的：单个 tanh 神经元，输出 −1 到 +1 之间的评估值。此处设计的是隐藏层。'
        ]
      },
      json: {
        title: '完整 JSON 配置：名称、输入、层、激活、初始化、优化器和学习超参数。应用会修改草稿；保存参赛者确认更改。',
        paragraphs: [
          'JSON 允许导入或分享此网络全部可编辑配置。不包含训练权重、对局历史或优化器状态。',
          '<strong>应用 JSON</strong> 将值加载到模态框草稿。<strong>生成 JSON</strong> 导出当前可见配置。<strong>复制 JSON</strong> 复制到剪贴板。应用后仍需点击“保存参赛者”确认。'
        ]
      }
    },
    ru: {
      name: {
        title: 'Отображаемое имя участника. Не меняет архитектуру, веса, обучение или силу игры.',
        paragraphs: [
          'Идентифицирует эту сеть в таблице, часах, графике и отчётах. Это метка, а не нейронный параметр.',
          'Изменение меняет только отображаемый текст. Не увеличивает и не снижает ёмкость, память, скорость или точность.'
        ]
      },
      optimizer: {
        title: 'Алгоритм, обновляющий веса и смещения во время обучения.',
        paragraphs: [
          '<strong>SGD:</strong> применяет градиент напрямую. Прост и тратит меньше памяти, но обновления шумнее и требуют более тонкой настройки.',
          '<strong>SGD + Momentum:</strong> накапливает часть направления прошлых градиентов. Ускоряет движение в стабильных направлениях и сглаживает колебания; добавляет одно состояние на параметр и может проскочить цель при избыточном импульсе.',
          '<strong>Adam:</strong> адаптирует шаг для каждого параметра по средним градиентов и их квадратов. Удобен на старте и терпим к разным масштабам; требует два доп. состояния на параметр, больше памяти и вычислений.',
          'Смена оптимизатора меняет способ обновления тех же весов. Слои и нейроны не добавляются. SGD занимает 1 блок памяти параметров; Momentum — 2; Adam — 3.'
        ]
      },
      activation: {
        title: 'Нелинейная функция, применяемая после каждого скрытого слоя.',
        paragraphs: [
          '<strong>ReLU:</strong> возвращает ноль для отрицательных входов и сохраняет положительные. Быстра и хорошо обучает глубокие сети; нейроны, застрявшие в отрицательной зоне, могут перестать учиться.',
          '<strong>Leaky ReLU:</strong> как ReLU, но пропускает малый наклон для отрицательных значений. Снижает риск «мёртвых нейронов»; вводит фиксированный наклон, который не всегда идеален.',
          '<strong>Tanh:</strong> сжимает активации между −1 и +1 вокруг нуля. Даёт ограниченные представления; при насыщении у −1 или +1 градиенты становятся малы и обучение замедляется.',
          '<strong>Sigmoid:</strong> плавно ограничивает активации диапазоном 0–1, что помогает контролировать их масштаб; однако выход не центрирован вокруг нуля, а на крайних входах функция насыщается, ослабляет градиенты и замедляет обучение.',
          '<strong>SiLU:</strong> вычисляет x·Sigmoid(x), плавно ослабляя отрицательные значения вместо резкого отсечения, как у ReLU. <strong>Преимущество:</strong> плавный отклик и сохранение градиента в части отрицательной области. <strong>Недостатки:</strong> вычислительно дороже ReLU и не гарантирует лучший результат. <strong>Стоит попробовать</strong>, если полезен плавный переход и есть запас времени; <strong>не стоит отдавать ей приоритет</strong>, когда важна максимальная скорость или сравнимые тесты не показывают улучшения относительно ReLU/Leaky ReLU.',
          '<strong>GELU:</strong> плавно взвешивает каждый вход, постепенно ослабляя отрицательные значения, а не резко отсекая их; здесь используется tanh-аппроксимация GELU. <strong>Преимущество:</strong> постепенный переход и возможность сохранить часть отрицательной информации. <strong>Недостатки:</strong> вычислительно дороже ReLU и не гарантирует лучший результат. <strong>Стоит попробовать</strong>, если сравнимые тесты показывают пользу и времени достаточно; <strong>не стоит отдавать ей приоритет</strong> при ограниченном времени или отсутствии выигрыша у более быстрых вариантов.',
          'Смена активации не меняет число параметров, но меняет представление зависимостей. Выход настраивается как tanh или sigmoid; значения sigmoid преобразуются обратно в знаковую оценку.'
        ]
      },
      outputActivation: {
        title: 'Нелинейная функция единственного выходного нейрона, оценивающего позицию.',
        paragraphs: [
          '<strong>Tanh:</strong> напрямую выдаёт оценку от −1 до +1 — тот же знаковый диапазон, что используют цели обучения.',
          '<strong>Sigmoid:</strong> выдаёт значение от 0 до 1; программа переводит его в знаковую оценку <code>2p − 1</code> для игры и обучения.',
          'Выход sigmoid не является вероятностью победы. Обе функции оценивают позиции в одном диапазоне, но отличаются формой и тем, как градиенты распространяются при обучении. Активация выхода настраивается независимо от скрытых слоёв.'
        ]
      },
      initializer: {
        title: 'Метод назначения начальных случайных весов при создании сети.',
        paragraphs: [
          '<strong>He:</strong> масштабирует разброс по размеру предыдущего слоя. Часто используется с ReLU, Leaky ReLU и похожими плавными активациями, такими как SiLU и GELU; подходящее сочетание зависит от сети.',
          '<strong>Xavier/Glorot:</strong> балансирует начальную дисперсию с учётом ширины входа и выхода слоя и подходит для tanh или sigmoid.',
          'Инициализация срабатывает только при создании весов. Её смена не меняет слои и параметры, но меняет стартовую точку обучения. Между раундами не применяется повторно: сеть сохраняет веса в турнире.'
        ]
      },
      learningRate: {
        title: 'Размер шага, с которым оптимизатор меняет каждый вес и смещение.',
        paragraphs: [
          'Увеличение даёт более крупные изменения и может ускорить начальное обучение, но повышает риск проскочить хорошее решение, начать колебаться или разойтись.',
          'Уменьшение даёт более плавные и стабильные изменения, но может сделать обучение слишком медленным для доступных раундов.',
          'Это не количество обновлений: оно задаётся отдельно в «Обновлений за партию». Сравнивайте значения в разных масштабах, не считая, что больше — всегда лучше.'
        ]
      },
      momentum: {
        title: 'Коэффициент импульса для SGD + Momentum; задаёт влияние накопленного направления прошлых градиентов.',
        paragraphs: [
          'Около нуля похож на обычный SGD: реагирует в основном на текущий градиент с малой инерцией.',
          'Более высокое значение сглаживает шум и ускоряет устойчивый прогресс, но сохраняет больше инерции и может проскочить полезную область или вызвать колебания.',
          'Используется только с оптимизатором Momentum. Это не то же самое, что скорость обучения: momentum накапливает направление; learning rate масштабирует итоговый шаг.'
        ]
      },
      beta1: {
        title: 'Adam β1: сколько сохраняется скользящее среднее градиента (первый момент).',
        paragraphs: [
          'Более высокое значение сильнее сглаживает колебания и придаёт больший вес истории; медленнее реагирует на свежие изменения.',
          'Более низкое значение быстрее реагирует на текущий градиент, но может быть шумнее.',
          'Действует только с Adam. Не увеличивает ёмкость сети: меняет адаптацию оптимизатора.'
        ]
      },
      beta2: {
        title: 'Adam β2: сколько сохраняется скользящее среднее квадрата градиента (второй момент).',
        paragraphs: [
          'Высокое значение даёт более плавную и устойчивую оценку масштаба, но медленнее адаптируется к резким изменениям.',
          'Низкое значение адаптируется быстрее, хотя оценка масштаба может сильнее колебаться.',
          'Действует только с Adam. Вместе с β1 определяет, как Adam адаптирует шаг каждого параметра.'
        ]
      },
      adamEpsilon: {
        title: 'Малая константа, добавляемая к знаменателю Adam для защиты от нестабильного деления.',
        paragraphs: [
          'Чуть большее значение даёт числовую защиту и ослабляет влияние слишком малых знаменателей, но при избытке может подавлять адаптацию Adam.',
          'Меньшее значение лучше сохраняет адаптацию при крошечных градиентах, но даёт меньше защиты от числовых ошибок.',
          'Используется только с Adam. Не путать с epsilon исследования, управляющим случайными ходами.'
        ]
      },
      trainSteps: {
        title: 'Число примеров из буфера опыта, используемых для обновления сети после каждой партии.',
        paragraphs: [
          'Увеличение обновлений даёт больше шансов учиться на свежем и накопленном опыте, но тратит больше времени и может переобучить доступный буфер.',
          'Уменьшение ускоряет турнир и снижает нагрузку, но сеть слабее использует только что сыгранные партии.',
          'Одно обновление — это один шаг обучения на выбранном примере; это не равно одному ходу или полной эпохе по всему буферу.'
        ]
      },
      replayCapacity: {
        title: 'Максимальное число позиций, хранимых в буфере опыта этой сети.',
        paragraphs: [
          'Увеличение сохраняет больше позиций из прошлых партий и повышает разнообразие, но расходует больше памяти и может удерживать устаревший опыт.',
          'Уменьшение экономит память и отдаёт приоритет новому опыту, но быстрее забывает прошлое и может вызывать колебания между партиями.',
          'При превышении ёмкости самые старые записи удаляются. У каждого участника свой буфер.'
        ]
      },
      gamma: {
        title: 'Коэффициент дисконтирования γ: вес будущей награды при построении целей обучения.',
        paragraphs: [
          'Около 1 сохраняет влияние далёких исходов, что важно, когда решение сказывается через много ходов; также может передавать более неопределённые цели.',
          'Ниже — приоритет ближним последствиям и ослабление далёких, но теряется информация о долгосрочных планах.',
          'Это не скорость обучения. γ меняет цель, которую пытается предсказать сеть; learning rate меняет величину сдвига весов к этой цели.'
        ]
      },
      lambda: {
        title: 'TD λ: смешивает краткосрочные TD-цели с возвратами, передающими информацию об итоговом результате.',
        paragraphs: [
          'Более низкий λ придаёт больший вес одношаговым TD-целям: обычно локальнее и меньше зависит от длинных возвратов, но хуже оценивает далёкие исходы.',
          'Более высокий λ распространяет больше информации о последовательности к ранним позициям и улучшает распределение заслуг, но также передаёт больше разброса результата.',
          'В данной реализации используется упрощённая рекурсивная смесь следующих значений и накопленного возврата; это не поисковый движок и не гарантия стабильного обучения.'
        ]
      },
      epsilon: {
        title: 'Вероятность выбрать случайный легальный ход вместо оценки всех альтернатив сетью.',
        paragraphs: [
          'Увеличение расширяет исследование разных ходов и снижает зависимость от ещё незрелой оценки сети, но приводит к более слабым ходам.',
          'Уменьшение заставляет сеть чаще следовать своей текущей оценке; если она пока плохая, сеть может повторять ошибки и мало исследовать.',
          'При 0 случайного выбора этим механизмом нет. При 1 все решения случайны. Случайный ход экономит дорогую оценку кандидатов на этом ходу.'
        ]
      },
      materialPrior: {
        title: 'Вес классической материальной оценки, объединяемой с нейронной оценкой при подсчёте очков хода.',
        paragraphs: [
          'Увеличение заставляет сеть сильнее ценить разницу пешек и фигур. Помогает избежать нелепых жертв в начале, но может сделать игру жадной и игнорировать позиционную компенсацию.',
          'Уменьшение оставляет больше влияния обученной оценке сети. Позволяет менее материальные планы, но пока сеть обучена слабо, оценки могут быть ненадёжны.',
          'Не меняет стоимость фигур и не обучает отдельную функцию: меняет пропорцию смешивания при выборе хода.'
        ]
      },
      mobility: {
        title: 'Добавляет 256 сигналов мобильности: карты достижимых клеток фигур обеих сторон и их связи с занятыми полями.',
        paragraphs: [
          '<strong>При включении</strong> добавляются 256 входов, и первая плотная матрица увеличивается. Сеть получает явные сигналы активности и контроля полей, которые не нужно выводить только из расстановки.',
          '<strong>Плюс:</strong> облегчает оценку пространства, активности и стеснённых фигур. <strong>Минус:</strong> увеличивает число параметров, память и время оценки; при этом карты — вспомогательное представление и не заменяют точный список легальных ходов.',
          'Отключение экономит эти затраты, но сеть должна учить паттерны мобильности только по плоскостям фигур.'
        ]
      },
      ruleState: {
        title: 'Добавляет 14 сигналов контекста правил: шах, права рокировки и поле взятия на проходе.',
        paragraphs: [
          '<strong>При включении</strong> сеть напрямую получает сведения о правилах, которые не всегда можно вывести по видимой позиции, особенно права рокировки и клетку взятия на проходе.',
          '<strong>Плюс:</strong> снижает неоднозначность и помогает оценивать тактику или исчезающие права. <strong>Минус:</strong> добавляет 14 входов и небольшие затраты для первого слоя.',
          'Отключение экономит эти входы, но сеть теряет явные сигналы части исторического состояния партии.'
        ]
      },
      lastMove: {
        title: 'Добавляет 128 сигналов, отмечающих клетки начала и конца последнего хода.',
        paragraphs: [
          '<strong>При включении</strong> добавляются две плоскости по 64 клетки: начало и конец предыдущего хода.',
          '<strong>Плюс:</strong> даёт свежий контекст, полезный для распознавания ответов, новых угроз или взятий в ответ. <strong>Минус:</strong> увеличивает первый слой и может быть избыточным, так как часть данных уже видна на доске.',
          'Отключение заставляет сеть оценивать текущую позицию без явной отметки прошлого хода.'
        ]
      },
      residualConnections: {
        title: 'Добавляет тождественные остаточные связи между соседними скрытыми слоями одинаковой ширины.',
        paragraphs: [
          '<strong>Что происходит:</strong> для пары слоёв одинаковой ширины активация предыдущего слоя прибавляется к взвешенной сумме и смещению следующего до применения функции активации: выход = активация(плотное преобразование(вход) + вход).',
          '<strong>Зачем это нужно:</strong> тождественный путь позволяет информации и градиентам проходить через блок не только по обученным весам. Это может облегчить оптимизацию более глубоких сетей и сохранить полезные представления, но не гарантирует более сильную игру.',
          '<strong>Требование к ширине:</strong> связь создаётся только между соседними скрытыми слоями с одинаковым числом нейронов. Значения по умолчанию [128, 64] несовместимы; [128, 128] подходит. В [128, 64, 64] связь будет только между двумя слоями по 64. При разной ширине остаётся обычное плотное соединение; проекция не добавляется.',
          '<strong>Затраты:</strong> тождественные связи не добавляют обучаемых весов или состояний оптимизатора, поэтому число параметров и оценка памяти не растут. Добавляется лишь небольшое вычисление.'
        ]
      },
      fixedPieces: {
        title: 'Обязательные 768 входов представляют 12 типов/сторон фигур на 64 клетках с точки зрения ходящего игрока. Их нельзя убрать, так как они образуют базовое описание доски.',
        paragraphs: [
          '<strong>Основа наблюдения:</strong> указывает, какая фигура и какого цвета занимает каждую клетку. Без этого блока у MLP не будет кодирования доски для оценки.',
          'Их нельзя уменьшить или отключить в этом эксперименте. Опции мобильности, состояния партии и последнего хода добавляются к этим 768 входам.'
        ]
      },
      architecture: {
        title: 'Каждая строка — это скрытый слой. Увеличение нейронов расширяет слой; добавление строки увеличивает глубину; удаление уменьшает глубину.',
        paragraphs: [
          '<strong>Глубина:</strong> добавление строки вводит ещё одно преобразование между слоями; удаление делает сеть более поверхностной. Большая глубина способна отражать сложные иерархические связи, но усложняет оптимизацию и удлиняет расчёт.',
          '<strong>Ширина:</strong> увеличение числа нейронов в строке расширяет представление слоя. Позволяет улавливать больше паттернов, но полносвязные слои соединяют каждый нейрон со всеми нейронами соседнего слоя: затраты растут примерно как прошлые нейроны × новые нейроны.',
          '<strong>Уменьшение:</strong> удаление нейронов или слоёв экономит память и ускоряет оценку, но слишком малая сеть может недообучиться. Слишком большая может быть медленной, исчерпать бюджет и переобучиться на малом опыте.',
          'Выход в этой лаборатории фиксирован: один нейрон tanh с оценкой от −1 до +1. Здесь проектируются только скрытые слои.'
        ]
      },
      json: {
        title: 'Полная конфигурация JSON: имя, входы, слои, активация, инициализатор, оптимизатор и гиперпараметры обучения. Применение меняет черновик; сохранение участника подтверждает изменения.',
        paragraphs: [
          'JSON позволяет импортировать или передавать всю редактируемую конфигурацию этой сети. Не содержит обученных весов, истории партий или состояния оптимизатора.',
          '<strong>Применить JSON</strong> загружает значения в черновик окна. <strong>Создать JSON</strong> выгружает видимые настройки. <strong>Копировать JSON</strong> копирует в буфер обмена. После применения нужно нажать «Сохранить участника».'
        ]
      }
    },
    de: {
      name: {
        title: 'Sichtbarer Name des Teilnehmers. Ändert weder Architektur, Gewichte, Lernen noch Spielstärke.',
        paragraphs: [
          'Identifiziert dieses Netz in Tabelle, Uhren, Diagramm und Berichten. Es ist ein Etikett, kein neuronaler Parameter.',
          'Eine Änderung ändert nur den angezeigten Text. Sie erhöht oder verringert weder Kapazität, Speicher, Geschwindigkeit noch Genauigkeit.'
        ]
      },
      optimizer: {
        title: 'Algorithmus, der Gewichte und Biases während des Trainings aktualisiert.',
        paragraphs: [
          '<strong>SGD:</strong> wendet den Gradienten direkt an. Einfach und speichersparsam, aber Updates können stärker rauschen und mehr Feinabstimmung erfordern.',
          '<strong>SGD + Momentum:</strong> sammelt einen Teil der Richtung früherer Gradienten. Kann Fortschritte in konsistenten Richtungen beschleunigen und Oszillationen glätten; fügt 1 Zustand pro Parameter hinzu und kann bei zu viel Impuls überschießen.',
          '<strong>Adam:</strong> passt die Schrittweite pro Parameter über Mittelwerte von Gradienten und quadrierten Gradienten an. Oft anfangs praktisch und tolerant gegenüber verschiedenen Skalen; benötigt 2 Extra-Zustände pro Parameter, mehr Speicher und Rechenzeit.',
          'Ein Wechsel des Optimierers ändert nur, wie dieselben Gewichte aktualisiert werden. Es fügt keine Schichten oder Neuronen hinzu. SGD nutzt 1 Parameterspeicherblock; Momentum 2; Adam 3.'
        ]
      },
      activation: {
        title: 'Nichtlineare Funktion nach jeder versteckten Schicht.',
        paragraphs: [
          '<strong>ReLU:</strong> gibt 0 für negative Eingaben zurück und behält positive. Schnell und gut für tiefe Netze; Neuronen, die im negativen Bereich bleiben, können aufhören zu lernen.',
          '<strong>Leaky ReLU:</strong> wie ReLU, lässt aber eine kleine Steigung für negative Werte durch. Reduziert das Risiko toter Neuronen; führt eine feste Steigung ein, die nicht für alle Daten ideal ist.',
          '<strong>Tanh:</strong> komprimiert Aktivierungen zwischen −1 und +1 um null. Liefert begrenzte Repräsentationen; bei Sättigung nahe −1 oder +1 werden Gradienten klein und das Lernen verlangsamt sich.',
          '<strong>Sigmoid:</strong> begrenzt Aktivierungen glatt auf 0 bis 1 und kann dadurch ihre Größenordnung kontrollieren; sie ist jedoch nicht um null zentriert und kann bei extremen Eingaben sättigen, Gradienten abschwächen und das Lernen verlangsamen.',
          '<strong>SiLU:</strong> berechnet x·Sigmoid(x) und schwächt negative Werte sanft ab, statt sie wie ReLU abrupt abzuschneiden. <strong>Vorteil:</strong> ein weicher Übergang, bei dem im negativen Bereich teilweise Gradienten erhalten bleiben. <strong>Nachteile:</strong> mehr Rechenaufwand als ReLU und keine garantierte Verbesserung. <strong>Probiere sie aus</strong>, wenn der weiche Übergang nützlich ist und genug Zeit für die Berechnung bleibt; <strong>priorisiere sie nicht</strong>, wenn maximale Geschwindigkeit zählt oder vergleichbare Tests keinen Vorteil gegenüber ReLU/Leaky ReLU zeigen.',
          '<strong>GELU:</strong> gewichtet Eingaben mit einer weichen Kurve und schwächt negative Werte schrittweise ab, statt sie abrupt abzuschneiden; diese Engine nutzt die tanh-Approximation von GELU. <strong>Vorteil:</strong> sanfte Übergänge und teilweise Erhaltung negativer Informationen. <strong>Nachteile:</strong> mehr Rechenaufwand als ReLU und keine garantierte Verbesserung. <strong>Probiere sie aus</strong>, wenn vergleichbare Tests einen Vorteil zeigen und genug Zeit vorhanden ist; <strong>priorisiere sie nicht</strong> bei knapper Zeit oder wenn schnellere Optionen gleich gut abschneiden.',
          'Die Aktivierung ändert nicht die Parameterzahl, aber die Darstellung von Beziehungen. Der einzelne Ausgang kann tanh oder sigmoid verwenden; sigmoid-Werte werden zurück in die vorzeichenbehaftete Bewertung abgebildet.'
        ]
      },
      outputActivation: {
        title: 'Nichtlineare Funktion des einzelnen Ausgabeneurons, das den Positionswert schätzt.',
        paragraphs: [
          '<strong>Tanh:</strong> gibt direkt eine Bewertung von −1 bis +1 aus, denselben vorzeichenbehafteten Bereich wie die Trainingsziele.',
          '<strong>Sigmoid:</strong> gibt einen Wert von 0 bis 1 aus; das Programm bildet ihn für Spiel und Training mit <code>2p − 1</code> auf den vorzeichenbehafteten Bereich ab.',
          'Die Sigmoid-Ausgabe ist keine Gewinnwahrscheinlichkeit. Beide Optionen bewerten Positionen im selben Bereich; sie unterscheiden sich in Funktionsform und Gradientenfluss beim Lernen. Die Ausgabeaktivierung ist unabhängig von den versteckten Aktivierungen.'
        ]
      },
      initializer: {
        title: 'Methode zur Zuweisung zufälliger Startgewichte beim Erstellen des Netzes.',
        paragraphs: [
          '<strong>He:</strong> skaliert die Streuung anhand der Größe der vorherigen Schicht. Eine übliche Wahl für ReLU, Leaky ReLU und ähnliche glatte Aktivierungen wie SiLU und GELU; die passende Kombination hängt vom Netzwerk ab.',
          '<strong>Xavier/Glorot:</strong> gleicht die Anfangsvarianz anhand der Ein- und Ausgabebreite aus und eignet sich für Aktivierungen wie tanh oder sigmoid.',
          'Die Initialisierung wirkt nur beim Erstellen der Gewichte. Sie ändert keine Schichten oder Parameter, aber den Startpunkt des Lernens. Sie wird zwischen Runden nicht erneut angewendet: Das Netz behält seine Gewichte im Turnier.'
        ]
      },
      learningRate: {
        title: 'Schrittweite, mit der der Optimierer jedes Gewicht und jeden Bias ändert.',
        paragraphs: [
          'Ein höherer Wert erzeugt größere Änderungen und kann das Anfangslernen beschleunigen, erhöht aber das Risiko, gute Lösungen zu überspringen, zu oszillieren oder zu divergieren.',
          'Ein niedrigerer Wert erzeugt kleinere, stabilere Änderungen, kann aber das Lernen zu stark verlangsamen oder in den verfügbaren Runden zu wenig Fortschritt bringen.',
          'Es ist nicht die Anzahl der Updates: Diese wird separat unter „Updates pro Partie“ eingestellt. Vergleiche Werte über verschiedene Skalen statt anzunehmen, größer sei besser.'
        ]
      },
      momentum: {
        title: 'Impulsfaktor für SGD + Momentum; steuert, wie stark die gesammelte Richtung früherer Gradienten wirkt.',
        paragraphs: [
          'Nahe null verhält es sich eher wie SGD: reagiert hauptsächlich auf den aktuellen Gradienten mit wenig Trägheit.',
          'Ein höherer Wert glättet Rauschen und kann anhaltenden Fortschritt beschleunigen, behält aber auch mehr Impuls und kann über eine gute Region hinausschießen oder oszillieren.',
          'Wird nur genutzt, wenn der Optimierer Momentum ist. Nicht dasselbe wie die Lernrate: Momentum sammelt Richtung; Lernrate skaliert die endgültige Schrittweite.'
        ]
      },
      beta1: {
        title: 'Adam β1: Wie viel vom gleitenden Mittel des Gradienten (erstes Moment) erhalten bleibt.',
        paragraphs: [
          'Ein höherer Wert glättet Schwankungen stärker und gewichtet die Historie mehr; reagiert möglicherweise langsamer auf jüngste Änderungen.',
          'Ein niedrigerer Wert reagiert stärker auf den aktuellen Gradienten, kann aber stärker rauschen.',
          'Wirkt nur bei Adam. Erhöht nicht die Netzkapazität: verändert nur die Anpassung des Optimierers.'
        ]
      },
      beta2: {
        title: 'Adam β2: Wie viel vom gleitenden Mittel des quadrierten Gradienten (zweites Moment) erhalten bleibt.',
        paragraphs: [
          'Ein hoher Wert liefert eine glattere, beständigere Skalenschätzung, passt sich aber langsamer an plötzliche Änderungen an.',
          'Ein niedriger Wert passt sich schneller an, obwohl die geschätzte Skala stärker schwanken kann.',
          'Wirkt nur bei Adam. Bestimmt zusammen mit β1, wie Adam die Schritte jedes Parameters anpasst.'
        ]
      },
      adamEpsilon: {
        title: 'Kleine Konstante im Adam-Nenner zur Vermeidung instabiler Divisionen.',
        paragraphs: [
          'Ein etwas größerer Wert bietet numerischen Schutz und verringert den Einfluss sehr kleiner Nenner, kann aber bei Übermaß die Adam-Anpassung dämpfen.',
          'Ein kleinerer Wert bewahrt die Anpassung bei winzigen Gradienten besser, bietet aber weniger Schutz vor numerischen Problemen.',
          'Wird nur mit Adam genutzt. Nicht mit Explorations-Epsilon verwechseln, das zufällige Züge steuert.'
        ]
      },
      trainSteps: {
        title: 'Anzahl der Replay-Beispiele, mit denen das Netz nach jeder Partie aktualisiert wird.',
        paragraphs: [
          'Mehr Updates bieten mehr Lernchancen aus jüngsten und gesammelten Erfahrungen, kosten aber mehr Trainingszeit und können das verfügbare Replay überanpassen.',
          'Weniger Updates beschleunigen das Turnier und begrenzen den Rechenaufwand, das Netz nutzt gespielte Partien aber weniger aus.',
          'Ein Update ist ein Trainingsschritt auf einem gezogenen Beispiel; es entspricht weder einem Zug noch einer vollen Epoche über das gesamte Replay.'
        ]
      },
      replayCapacity: {
        title: 'Maximale Anzahl von Erfahrungen im Replay-Buffer dieses Netzes.',
        paragraphs: [
          'Eine Erhöhung bewahrt mehr Positionen früherer Partien und erhöht die Vielfalt, verbraucht aber mehr Speicher und kann veraltete Erfahrungen behalten.',
          'Eine Verringerung spart Speicher und priorisiert jüngste Erfahrungen, vergisst aber schneller und kann das Lernen zwischen Partien schwanken lassen.',
          'Bei Überschreiten der Kapazität werden älteste Erfahrungen verworfen. Jeder Teilnehmer hat seinen eigenen Replay-Buffer.'
        ]
      },
      gamma: {
        title: 'Diskontierungsfaktor γ: Wie stark zukünftige Belohnung beim Aufbau der Lernziele wiegt.',
        paragraphs: [
          'Nahe 1 bewahrt mehr Einfluss ferner Ergebnisse, wichtig wenn eine Entscheidung viele Züge später wirkt; kann auch unsicherere Ziele propagieren.',
          'Niedriger priorisiert nahe Folgen und verringert den Einfluss ferner Ergebnisse, verliert aber Information über langfristige Pläne.',
          'Es ist nicht die Lernrate. γ ändert das Ziel, das das Netz vorherzusagen versucht; die Lernrate ändert, wie stark Gewichte sich diesem Ziel nähern.'
        ]
      },
      lambda: {
        title: 'TD λ: mischt kurzfristige TD-Ziele mit Returns, die Informationen des Endergebnisses propagieren.',
        paragraphs: [
          'Ein niedrigeres λ gewichtet Einstufen-TD-Ziele stärker: meist lokaler und weniger abhängig von langen Returns, ordnet aber ferne Ergebnisse schlechter zu.',
          'Ein höheres λ propagiert mehr Sequenzinformation zu früheren Positionen und kann die Kreditvergabe verbessern, überträgt aber auch mehr Ergebnisvariabilität.',
          'Diese Implementierung nutzt eine vereinfachte rekursive Mischung aus Folgewerten und akkumuliertem Return; sie ist weder eine Suchmaschine noch eine Garantie für stabiles Lernen.'
        ]
      },
      epsilon: {
        title: 'Wahrscheinlichkeit, einen zufälligen legalen Zug zu wählen statt alle Alternativen mit dem Netz zu bewerten.',
        paragraphs: [
          'Eine Erhöhung erkundet mehr verschiedene Züge und verringert die Abhängigkeit von einer noch unreifen Netzbewertung, führt aber zu mehr schwachen Zügen.',
          'Eine Verringerung lässt das Netz häufiger seiner aktuellen Bewertung folgen; ist diese noch schlecht, kann es Fehler wiederholen und wenig erkunden.',
          'Bei Wert 0 gibt es keine zufällige Auswahl durch diesen Mechanismus. Bei Wert 1 sind alle Züge zufällig. Ein Zufallszug spart in diesem Zug die teure Kandidatenbewertung.'
        ]
      },
      materialPrior: {
        title: 'Gewicht der klassischen Materialbewertung, die bei der Zugbewertung mit der neuronalen Bewertung kombiniert wird.',
        paragraphs: [
          'Eine Erhöhung lässt das Netz Bauern- und Figurenunterschiede stärker gewichten. Verhindert anfangs absurde Materialopfer, kann es aber gierig machen und positionelle Kompensation ignorieren.',
          'Eine Verringerung überlässt der gelernten Netzbewertung mehr Einfluss. Ermöglicht weniger materielle Pläne, aber solange das Netz schlecht gelernt hat, sind Bewertungen unzuverlässig.',
          'Ändert weder Figurenwerte noch trainiert es eine separate Funktion: ändert nur die Mischung im Zugwähler.'
        ]
      },
      mobility: {
        title: 'Fügt 256 Mobilitätssignale hinzu: Karten erreichbarer Felder beider Seiten und deren Bezug zu besetzten Feldern.',
        paragraphs: [
          '<strong>Aktiviert</strong> werden 256 Eingänge hinzugefügt und die erste dichte Matrix wird größer. Das Netz erhält explizite Aktivitäts- und Feldkontrollsignale, die es nicht allein aus der Position ableiten muss.',
          '<strong>Vorteil:</strong> erleichtert Bewertung von Raum, Aktivität und eingeschränkten Figuren. <strong>Nachteil:</strong> erhöht Parameter, Speicher und Rechenzeit; zudem sind diese Karten eine Hilfsdarstellung und ersetzen nicht die exakte Zugliste.',
          'Deaktiviert spart das diese Kosten, aber das Netz muss Mobilitätsmuster allein aus den Figurenebenen lernen.'
        ]
      },
      ruleState: {
        title: 'Fügt 14 Regelkontext-Signale hinzu: Schach, Rochaderechte und En-passant-Zielfeld.',
        paragraphs: [
          '<strong>Aktiviert</strong> erhält das Netz direkt Regelinformationen, die sich nicht immer aus der sichtbaren Stellung ableiten lassen, besonders Rochaderechte und En-passant-Feld.',
          '<strong>Vorteil:</strong> verringert Mehrdeutigkeiten und hilft bei taktischen Stellungen. <strong>Nachteil:</strong> fügt 14 Eingänge und geringe Kosten zur ersten Schicht hinzu.',
          'Deaktiviert spart diese Eingänge, das Netz verliert jedoch explizite Signale eines Teils des historischen Spielstatus.'
        ]
      },
      lastMove: {
        title: 'Fügt 128 Signale hinzu, die Start- und Zielfeld des letzten Zuges markieren.',
        paragraphs: [
          '<strong>Aktiviert</strong> werden zwei 64-Felder-Ebenen hinzugefügt: Start und Ziel des vorherigen Zuges.',
          '<strong>Vorteil:</strong> liefert aktuellen Kontext für Antworten, neue Drohungen oder Rückschläge. <strong>Nachteil:</strong> vergrößert die erste Schicht und kann redundant sein, da ein Teil bereits auf dem Brett sichtbar ist.',
          'Deaktiviert bewertet das Netz die aktuelle Stellung ohne explizite Markierung des vorherigen Zuges.'
        ]
      },
      residualConnections: {
        title: 'Fügt Identitäts-Residualverbindungen zwischen benachbarten versteckten Schichten gleicher Breite hinzu.',
        paragraphs: [
          '<strong>Funktion:</strong> Bei einem passenden Schichtpaar wird die Aktivierung der vorherigen Schicht vor der Aktivierungsfunktion zur gewichteten Summe und zum Bias der nächsten addiert: Ausgabe = Aktivierung(dichte Transformation(Eingabe) + Eingabe).',
          '<strong>Möglicher Nutzen:</strong> Der Identitätspfad lässt Informationen und Gradienten den Block durchlaufen, ohne nur von gelernten Gewichten abzuhängen. Das kann tiefere Netze leichter optimierbar machen und nützliche Repräsentationen erhalten, garantiert aber keine stärkere Spielweise.',
          '<strong>Breitenanforderung:</strong> Verbindungen entstehen nur zwischen benachbarten versteckten Schichten mit gleicher Neuronenzahl. Die Standardwerte [128, 64] passen nicht; [128, 128] schon. Bei [128, 64, 64] wird nur das letzte Paar verbunden. Bei unterschiedlichen Breiten bleibt die normale dichte Verbindung; es wird keine Projektion ergänzt.',
          '<strong>Aufwand:</strong> Identitätsverbindungen fügen keine trainierbaren Gewichte oder Optimiererzustände hinzu und erhöhen daher weder Parameterzahl noch geschätzten Speicherbedarf. Sie verursachen nur eine kleine zusätzliche Berechnung.'
        ]
      },
      fixedPieces: {
        title: 'Die 768 Pflichteingänge stehen für 12 Figurentypen/-seiten auf 64 Feldern aus Sicht des Spielers am Zug. Sie lassen sich nicht entfernen, da sie die Grundbeschreibung des Brettes bilden.',
        paragraphs: [
          '<strong>Grundlage der Beobachtung:</strong> zeigt, welche Figur welches Feld besetzt und zu welcher Seite sie gehört. Ohne diesen Block hätte das MLP keine Brettkodierung zur Bewertung.',
          'Kann in diesem Experiment nicht reduziert oder deaktiviert werden. Mobilität, Spielstatus und letzter Zug werden zu diesen 768 Eingängen addiert.'
        ]
      },
      architecture: {
        title: 'Jede Zeile ist eine versteckte Schicht. Mehr Neuronen verbreitern sie; eine Zeile hinzufügen erhöht die Tiefe; entfernen verringert die Tiefe.',
        paragraphs: [
          '<strong>Tiefe:</strong> eine Zeile hinzufügen ergänzt eine weitere Transformation zwischen Schichten; entfernen macht das Netz flacher. Mehr Tiefe kann komplexere hierarchische Beziehungen darstellen, erschwert aber die Optimierung und verlängert die Berechnung.',
          '<strong>Breite:</strong> mehr Neuronen in einer Zeile erweitern die Repräsentation dieser Schicht. Erfasst mehr Muster, aber dichte Schichten verbinden jedes Neuron mit allen der Nachbarschicht: Kosten wachsen etwa wie vorherige × neue Neuronen.',
          '<strong>Reduzieren:</strong> weniger Neuronen oder Schichten sparen Speicher und beschleunigen die Bewertung, ein zu kleines Netz kann aber unteranpassen (Underfitting). Ein zu großes kann langsam sein, das Budget sprengen und wenige Erfahrungen überanpassen.',
          'Der Ausgang ist konfigurierbar: ein tanh- oder sigmoid-Neuron. Sigmoid-Ausgaben werden in den vorzeichenbehafteten Bewertungsbereich zurückgeführt; versteckte Schichten und Ausgangsaktivierung sind unabhängig konfigurierbar.'
        ]
      },
      json: {
        title: 'Vollständige JSON-Konfiguration: Name, Eingänge, Schichten, Aktivierung, Initialisierer, Optimierer und Lernhyperparameter. Anwenden ändert den Entwurf; Teilnehmer speichern bestätigt.',
        paragraphs: [
          'JSON ermöglicht das Importieren oder Teilen der gesamten bearbeitbaren Konfiguration dieses Netzes. Enthält keine trainierten Gewichte, Partiehistorie oder Optimierer-Zustand.',
          '<strong>JSON anwenden</strong> lädt Werte in den Entwurf. <strong>JSON erzeugen</strong> gibt die sichtbare Konfiguration aus. <strong>JSON kopieren</strong> kopiert in die Zwischenablage. Nach dem Anwenden muss noch „Teilnehmer speichern“ geklickt werden.'
        ]
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    initLangSelector();
    applyLang(getLang());
  });
})();
