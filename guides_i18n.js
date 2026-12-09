(function(){
  const G = {
    en: {
      name: {
        title: 'Visible name of the competitor. Does not change architecture, weights, learning, or playing strength.',
        paragraphs: [
          'Identifies this network in the table, clocks, chart, and reports. It is just a label, not a neural parameter.',
          'Changing it only changes the displayed text. It does not change capacity, memory, speed, or accuracy.'
        ]
      },
      optimizer: {
        title: 'Algorithm that updates weights and biases during training.',
        paragraphs: [
          '<strong>SGD:</strong> applies the gradient directly. Simple and uses minimal memory, but updates can be noisier.',
          '<strong>SGD + Momentum:</strong> accumulates past gradient direction to speed up consistent progress and smooth oscillations; adds 1 state per parameter.',
          '<strong>Adam:</strong> adapts step sizes per parameter using gradient averages and squared gradients; converges fast early on but needs 2 extra states per parameter.'
        ]
      },
      activation: {
        title: 'Non-linear function applied after each hidden layer.',
        paragraphs: [
          '<strong>ReLU:</strong> outputs 0 for negative inputs and keeps positive ones. Fast, though neurons stuck in negative values may stop learning.',
          '<strong>Leaky ReLU:</strong> allows a small slope for negative values, reducing dead neurons.',
          '<strong>Tanh:</strong> squashes values to [-1, +1] centered at zero; can saturate at extremes and weaken gradients.'
        ]
      },
      initializer: {
        title: 'Method used to assign initial random weights when creating the network.',
        paragraphs: [
          '<strong>He:</strong> scales variance by previous layer size; designed for ReLU and Leaky ReLU.',
          '<strong>Xavier:</strong> more conservative scale suited for Tanh and smooth symmetric activations.',
          'Initialization only runs when weights are created at the start of the tournament.'
        ]
      },
      learningRate: {
        title: 'Step size used by the optimizer to update weights and biases.',
        paragraphs: [
          'Higher values learn faster initially but risk oscillating or diverging.',
          'Lower values are more stable but may learn too slowly within the available rounds.'
        ]
      },
      momentum: {
        title: 'Momentum factor for SGD + Momentum; controls how much past gradient direction is kept.',
        paragraphs: [
          'Near 0 behaves like plain SGD; higher values smooth noise and build inertia, but can overshoot.',
          'Only used when the selected optimizer is SGD + Momentum.'
        ]
      },
      beta1: {
        title: 'Adam β1: exponential decay rate for the first moment (gradient mean).',
        paragraphs: [
          'Higher values smooth variations more; lower values react faster to recent gradients. Only used with Adam.'
        ]
      },
      beta2: {
        title: 'Adam β2: exponential decay rate for the second moment (squared gradient mean).',
        paragraphs: [
          'Higher values keep a steadier scale estimate; lower values adapt faster to magnitude changes. Only used with Adam.'
        ]
      },
      adamEpsilon: {
        title: 'Small constant added to Adam denominator to prevent division by zero.',
        paragraphs: [
          'Improves numerical stability when gradients are tiny. Only used with Adam (not related to exploration epsilon).'
        ]
      },
      trainSteps: {
        title: 'Number of replay samples used to update the network after each game.',
        paragraphs: [
          'More updates give more learning opportunities per round at the cost of extra training time between games.'
        ]
      },
      replayCapacity: {
        title: 'Maximum number of experiences kept in this network replay buffer.',
        paragraphs: [
          'Higher capacity retains more diverse past positions using more RAM; lower capacity uses less memory and adapts faster to recent play.'
        ]
      },
      gamma: {
        title: 'Discount factor γ: weight of future rewards when building learning targets.',
        paragraphs: [
          'Values near 1 preserve long-term outcomes; lower values focus on immediate consequences.'
        ]
      },
      lambda: {
        title: 'TD λ: blends short-horizon TD targets with full-game return.',
        paragraphs: [
          'Low λ relies more on local estimates; high λ propagates the final game result further back.'
        ]
      },
      epsilon: {
        title: 'Probability of picking a random legal move instead of the highest-scoring move.',
        paragraphs: [
          'Higher values increase exploration; lower values exploit what the network has already learned.'
        ]
      },
      materialPrior: {
        title: 'Weight of classic material evaluation added to the neural score when picking moves.',
        paragraphs: [
          'Higher values prioritize piece balance; 0 relies purely on the neural network evaluation.'
        ]
      },
      mobility: {
        title: 'Adds 256 mobility signals: reachable squares maps for both sides.',
        paragraphs: [
          '<strong>When enabled:</strong> adds 256 inputs so the network receives explicit activity and square-control signals.',
          '<strong>Pro:</strong> helps evaluate space and restricted pieces. <strong>Con:</strong> increases first-layer weights, RAM, and inference time.',
          'When disabled, it saves memory and compute, but the network must infer mobility from piece planes.'
        ]
      },
      ruleState: {
        title: 'Adds 14 rule-state signals: check, castling rights, and en passant.',
        paragraphs: [
          '<strong>When enabled:</strong> provides explicit rule context that cannot always be deduced from piece positions alone.',
          '<strong>Pro:</strong> reduces ambiguity at a tiny cost (14 inputs). When disabled, those explicit flags are omitted.'
        ]
      },
      lastMove: {
        title: 'Adds 128 signals marking origin and destination squares of the previous move.',
        paragraphs: [
          '<strong>When enabled:</strong> adds two 64-square planes for the last move origin and destination.',
          '<strong>Pro:</strong> gives recent temporal context for threats and recaptures. <strong>Con:</strong> enlarges the first layer.'
        ]
      },
      fixedPieces: {
        title: 'Mandatory 768 inputs: 12 piece planes × 64 squares from the side-to-move perspective.',
        paragraphs: [
          '<strong>Core board encoding:</strong> shows which piece occupies each square and its color. Cannot be disabled.'
        ]
      },
      architecture: {
        title: 'Hidden layers configuration.',
        paragraphs: [
          '<strong>Depth:</strong> adding a layer adds another non-linear transformation; too many layers can slow optimization.',
          '<strong>Width:</strong> more neurons capture more patterns, but dense matrix size grows as prev × next neurons.',
          'Output is fixed: 1 tanh neuron producing an evaluation in [-1, +1].'
        ]
      },
      json: {
        title: 'Full JSON configuration for this competitor.',
        paragraphs: [
          'Contains name, inputs, layers, activation, initializer, optimizer, and learning hyperparameters (no trained weights).',
          '<strong>Apply JSON</strong> loads values into the draft; click <strong>Save competitor</strong> to confirm.'
        ]
      }
    },
    zh: {
      name: { title: '参赛者显示名称，不改变架构、权重、学习或棋力。', paragraphs: ['用于在表格、计时器、图表和报告中标识此网络，仅为标签。'] },
      optimizer: { title: '训练时更新权重和偏置的优化算法。', paragraphs: ['<strong>SGD：</strong>直接使用梯度更新，内存占用最低。', '<strong>SGD + Momentum：</strong>累积历史梯度方向以加速并平滑震荡。', '<strong>Adam：</strong>自适应步长，初期收敛快，但每个参数需额外 2 个状态内存。'] },
      activation: { title: '应用于每个隐藏层后的非线性激活函数。', paragraphs: ['<strong>ReLU：</strong>负值归零、正值保留，速度快但可能出现神经元死亡。', '<strong>Leaky ReLU：</strong>负值保留微小斜率，减少神经元死亡。', '<strong>Tanh：</strong>将输出压缩到 [-1, +1]，极端值易饱和。'] },
      initializer: { title: '创建网络时分配初始随机权重的方法。', paragraphs: ['<strong>He：</strong>适合 ReLU 与 Leaky ReLU。', '<strong>Xavier：</strong>适合 Tanh 等对称激活函数。'] },
      learningRate: { title: '优化器每次更新权重的步长。', paragraphs: ['过高易震荡或发散；过低则收敛过慢。'] },
      momentum: { title: 'SGD + Momentum 的动量系数。', paragraphs: ['接近 0 类似普通 SGD；较高可平滑噪声但可能过冲。仅用于 Momentum。'] },
      beta1: { title: 'Adam β1：一阶矩（梯度均值）衰减率。', paragraphs: ['仅用于 Adam。'] },
      beta2: { title: 'Adam β2：二阶矩（梯度平方均值）衰减率。', paragraphs: ['仅用于 Adam。'] },
      adamEpsilon: { title: 'Adam 分母防除零常数。', paragraphs: ['提高数值稳定性。仅用于 Adam。'] },
      trainSteps: { title: '每局结束后从回放池抽取并更新的步数。', paragraphs: ['步数越多学习机会越多，但轮间训练耗时更长。'] },
      replayCapacity: { title: '经验回放池保留的最大局面数。', paragraphs: ['容量越大保留历史越多但占用更多内存。'] },
      gamma: { title: '折扣因子 γ：远期结果的权重。', paragraphs: ['接近 1 重视长期结果；较低则更关注近期结果。'] },
      lambda: { title: 'TD λ：混合短期估计与终局回报。', paragraphs: ['较低依赖局部估计；较高将终局结果更直接地向前传播。'] },
      epsilon: { title: '随机选择合法走法的探索概率。', paragraphs: ['越高探索越多；越低越依赖当前网络评估。'] },
      materialPrior: { title: '走法评估中叠加传统子力价值的权重。', paragraphs: ['为 0 时完全由神经网络独立评估。'] },
      mobility: { title: '增加 256 个机动性信号（双方可达格映射）。', paragraphs: ['<strong>启用后：</strong>增加 256 个输入，显式提供子力活跃度与控制格信息。', '<strong>优点：</strong>有助于评估空间与受限棋子。<strong>缺点：</strong>增加首层参数、内存与计算耗时。', '关闭可节省资源，但网络需自行从棋子位置推断机动性。'] },
      ruleState: { title: '增加 14 个规则状态信号（将军、易位权、吃过路兵）。', paragraphs: ['<strong>启用后：</strong>提供无法仅从静态棋子位置推断的规则上下文，开销极小（14 输入）。'] },
      lastMove: { title: '增加 128 个信号标记上一步棋的起点和终点。', paragraphs: ['<strong>启用后：</strong>添加两个 64 格平面标记上一步起止格，有助于识别近期威胁。'] },
      fixedPieces: { title: '必选 768 输入：当前走子方视角的 12 个棋子平面 × 64 格。', paragraphs: ['<strong>核心棋盘编码：</strong>表示每格棋子类型与颜色，不可关闭。'] },
      architecture: { title: '隐藏层配置。', paragraphs: ['<strong>深度与宽度：</strong>更多层或神经元可提升表达能力，但参数与计算成本按前层×后层增长。输出固定为 1 个 tanh 神经元（[-1, +1]）。'] },
      json: { title: '此参赛者的完整 JSON 配置。', paragraphs: ['包含名称、输入、层数、激活、初始化、优化器与学习超参数（不含训练权重）。'] }
    },
    ru: {
      name: { title: 'Отображаемое имя участника. Не влияет на архитектуру, веса или силу игры.', paragraphs: ['Используется только как метка в таблице, часах, графиках и отчётах.'] },
      optimizer: { title: 'Алгоритм обновления весов и смещений при обучении.', paragraphs: ['<strong>SGD:</strong> прямое обновление по градиенту, минимум памяти.', '<strong>SGD + Momentum:</strong> накапливает направление прошлых градиентов (+1 буфер на параметр).', '<strong>Adam:</strong> адаптивный шаг по первому и второму моментам (+2 буфера на параметр).'] },
      activation: { title: 'Нелинейная функция после каждого скрытого слоя.', paragraphs: ['<strong>ReLU:</strong> быстрая, но нейроны могут «умереть» в отрицательной зоне.', '<strong>Leaky ReLU:</strong> сохраняет малый наклон для отрицательных значений.', '<strong>Tanh:</strong> сжимает значения в [-1, +1], насыщается на краях.'] },
      initializer: { title: 'Метод начальной случайной инициализации весов.', paragraphs: ['<strong>He:</strong> оптимален для ReLU и Leaky ReLU.', '<strong>Xavier:</strong> подходит для Tanh и симметричных активаций.'] },
      learningRate: { title: 'Размер шага обновления весов.', paragraphs: ['Слишком высокий вызывает колебания; слишком низкий замедляет обучение.'] },
      momentum: { title: 'Коэффициент инерции для SGD + Momentum.', paragraphs: ['Около 0 работает как обычный SGD; выше — сглаживает шум. Только для Momentum.'] },
      beta1: { title: 'Adam β1: память скользящего среднего градиента.', paragraphs: ['Используется только с Adam.'] },
      beta2: { title: 'Adam β2: память скользящего среднего квадрата градиента.', paragraphs: ['Используется только с Adam.'] },
      adamEpsilon: { title: 'Малая константа в знаменателе Adam для защиты от деления на ноль.', paragraphs: ['Используется только с Adam.'] },
      trainSteps: { title: 'Число шагов обучения после каждой партии.', paragraphs: ['Больше шагов — больше обучения за раунд, но дольше пауза между партиями.'] },
      replayCapacity: { title: 'Максимум позиций в буфере опыта этой сети.', paragraphs: ['Больше ёмкость — больше разнообразия и выше расход ОЗУ.'] },
      gamma: { title: 'Коэффициент дисконтирования γ для будущих наград.', paragraphs: ['Ближе к 1 учитывает дальние последствия; ниже — ближние.'] },
      lambda: { title: 'TD λ: баланс между локальными оценками и итогом партии.', paragraphs: ['Низкий λ опирается на локальные оценки; высокий дальше передаёт исход игры.'] },
      epsilon: { title: 'Вероятность случайного легального хода (исследование).', paragraphs: ['Выше — больше случайных ходов; ниже — больше опоры на оценку сети.'] },
      materialPrior: { title: 'Вес классической материальной оценки при выборе хода.', paragraphs: ['При 0 сеть полагается только на собственную оценку.'] },
      mobility: { title: 'Добавляет 256 входов мобильности: карты доступных клеток обеих сторон.', paragraphs: ['<strong>При включении:</strong> добавляет 256 входов с явными сигналами активности и контроля полей.', '<strong>Плюс:</strong> помогает оценивать пространство. <strong>Минус:</strong> увеличивает первую матрицу, ОЗУ и время расчёта.', 'При отключении экономит ресурсы, но сеть должна сама выводить мобильность из фигур.'] },
      ruleState: { title: 'Добавляет 14 сигналов правил: шах, права рокировки и взятие на проходе.', paragraphs: ['<strong>При включении:</strong> даёт явный контекст правил при минимальных затратах (14 входов).'] },
      lastMove: { title: 'Добавляет 128 входов: клетки начала и конца предыдущего хода.', paragraphs: ['<strong>При включении:</strong> добавляет две плоскости по 64 клетки для контекста последних угроз.'] },
      fixedPieces: { title: 'Обязательные 768 входов: 12 плоскостей фигур × 64 клетки со стороны ходящего.', paragraphs: ['<strong>Базовое кодирование доски:</strong> нельзя отключить.'] },
      architecture: { title: 'Настройка скрытых слоёв.', paragraphs: ['<strong>Глубина и ширина:</strong> больше слоёв и нейронов повышают ёмкость, но размер матриц растёт как пред. × след. нейроны. Выход фиксирован: 1 нейрон tanh в [-1, +1].'] },
      json: { title: 'Полная JSON-конфигурация участника.', paragraphs: ['Содержит имя, входы, слои, активацию, инициализатор, оптимизатор и гиперпараметры (без обученных весов).'] }
    },
    de: {
      name: { title: 'Sichtbarer Name des Teilnehmers. Ändert weder Architektur noch Gewichte oder Spielstärke.', paragraphs: ['Dient nur als Beschriftung in Tabelle, Uhren, Diagrammen und Berichten.'] },
      optimizer: { title: 'Algorithmus zur Aktualisierung der Gewichte beim Training.', paragraphs: ['<strong>SGD:</strong> direktes Gradienten-Update, minimaler Speicher.', '<strong>SGD + Momentum:</strong> akkumuliert vergangene Gradientenrichtungen (+1 Zustand pro Parameter).', '<strong>Adam:</strong> adaptive Schrittweiten (+2 Zustände pro Parameter).'] },
      activation: { title: 'Nichtlineare Funktion nach jeder versteckten Schicht.', paragraphs: ['<strong>ReLU:</strong> schnell, aber Risiko toter Neuronen.', '<strong>Leaky ReLU:</strong> kleine negative Steigung verhindert tote Neuronen.', '<strong>Tanh:</strong> komprimiert auf [-1, +1], sättigt an Rändern.'] },
      initializer: { title: 'Methode zur zufälligen Startinitialisierung der Gewichte.', paragraphs: ['<strong>He:</strong> ideal für ReLU und Leaky ReLU.', '<strong>Xavier:</strong> ideal für Tanh und symmetrische Aktivierungen.'] },
      learningRate: { title: 'Schrittweite der Gewichtsaktualisierung.', paragraphs: ['Zu hoch führt zu Oszillation; zu niedrig verlangsamt das Lernen.'] },
      momentum: { title: 'Impulsfaktor für SGD + Momentum.', paragraphs: ['Nahe 0 wie reines SGD; höher glättet Rauschen. Nur für Momentum.'] },
      beta1: { title: 'Adam β1: Glättung des ersten Moments (Gradientenmittel).', paragraphs: ['Nur für Adam.'] },
      beta2: { title: 'Adam β2: Glättung des zweiten Moments (quadrierter Gradient).', paragraphs: ['Nur für Adam.'] },
      adamEpsilon: { title: 'Kleine Konstante im Adam-Nenner gegen Division durch null.', paragraphs: ['Nur für Adam.'] },
      trainSteps: { title: 'Anzahl der Replay-Updates nach jeder Partie.', paragraphs: ['Mehr Schritte bedeuten mehr Training pro Runde, aber längere Pausen.'] },
      replayCapacity: { title: 'Maximale Anzahl gespeicherter Erfahrungen im Replay Buffer.', paragraphs: ['Höhere Kapazität bewahrt mehr Vielfalt, verbraucht aber mehr RAM.'] },
      gamma: { title: 'Diskontierungsfaktor γ für zukünftige Belohnungen.', paragraphs: ['Nahe 1 gewichtet langfristige Ergebnisse stärker.'] },
      lambda: { title: 'TD λ: mischt lokale TD-Ziele mit dem Endergebnis.', paragraphs: ['Niedriges λ nutzt lokale Schätzungen; hohes λ propagiert das Partieergebnis weiter.'] },
      epsilon: { title: 'Wahrscheinlichkeit für einen zufälligen legalen Zug (Exploration).', paragraphs: ['Höher bedeutet mehr Exploration; niedriger nutzt stärker Gelerntes.'] },
      materialPrior: { title: 'Gewicht der klassischen Materialbewertung bei der Zugwahl.', paragraphs: ['Bei 0 entscheidet allein das neuronale Netz.'] },
      mobility: { title: 'Fügt 256 Mobilitätssignale hinzu: Karten erreichbarer Felder beider Seiten.', paragraphs: ['<strong>Aktiviert:</strong> fügt 256 Eingänge für explizite Aktivität und Feldkontrolle hinzu.', '<strong>Vorteil:</strong> hilft bei Raum- und Aktivitätsbewertung. <strong>Nachteil:</strong> erhöht Gewichte, RAM und Rechenzeit.', 'Deaktiviert spart Ressourcen, das Netz muss Mobilität selbst ableiten.'] },
      ruleState: { title: 'Fügt 14 Regel-Signale hinzu: Schach, Rochaderechte und En passant.', paragraphs: ['<strong>Aktiviert:</strong> liefert expliziten Regelkontext bei minimalen Kosten (14 Eingänge).'] },
      lastMove: { title: 'Fügt 128 Signale für Start- und Zielfeld des letzten Zuges hinzu.', paragraphs: ['<strong>Aktiviert:</strong> fügt zwei 64-Felder-Ebenen für den vorherigen Zug hinzu.'] },
      fixedPieces: { title: 'Pflicht: 768 Eingänge (12 Figurenebenen × 64 Felder aus Sicht des Zugrechts).', paragraphs: ['<strong>Basis-Brettkodierung:</strong> kann nicht deaktiviert werden.'] },
      architecture: { title: 'Konfiguration der versteckten Schichten.', paragraphs: ['<strong>Tiefe & Breite:</strong> mehr Schichten/Neuronen erhöhen die Kapazität, aber der Aufwand wächst mit vorherige × nächste Neuronen. Ausgang fix: 1 tanh-Neuron in [-1, +1].'] },
      json: { title: 'Vollständige JSON-Konfiguration dieses Teilnehmers.', paragraphs: ['Enthält Name, Eingänge, Schichten, Aktivierung, Initialisierer, Optimierer und Hyperparameter (ohne trainierte Gewichte).'] }
    }
  };
  window.NNT_GUIDES = G;
})();
