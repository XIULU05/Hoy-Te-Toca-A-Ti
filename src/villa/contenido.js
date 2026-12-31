const paginas=[
["Navidad en casa",`Hay una parte de la Navidad contigo que me ilusiona más que abrir los regalos. Es esa hora en que ya todo el mundo se ha ido, quedan dos vasos por recoger y tú caminas por la casa apagando las luces.

Déjame encendido el arbolito un rato. Ven, que hice chocolate para los dos. El mío ya lo probé y, por supuesto, me quemé la lengua.

Quiero oírte reír bajito para que nadie se despierte. Y cuando se te cierren los ojos en mi hombro, quiero poder quedarme ahí, quieto, sin tener que despertarte para despedirme.

Qué regalo tan grande sería, mi amor, que se nos hiciera tarde y ya estuviéramos en casa.`],
["Una tarde de películas",`Te extraño hasta en cosas que todavía no hemos hecho.

Extraño, por ejemplo, una tarde de lluvia en la que llevemos cuarenta minutos eligiendo una película y tú me digas que ponga cualquiera. Los dos sabemos que la primera que elija va a ser precisamente la que no quieres ver.

Quisiera una sala para nosotros solos. Espacio para estirar las piernas, para abrazarte sin mirar alrededor, para pausar la película porque de repente te acordaste de algo que querías contarme.

Y si al final me preguntas de qué trataba, probablemente tenga que admitir que me perdí la mitad.

Desde mi lado del sofá se veía tu cara cada vez que te reías.`],
["Un paseo en el campo",`Me imagino llegando contigo a una granja. Te diría que tenemos toda la tarde y aun así, por si acaso, llevaría agua, algo de comer y el cargador. Porque tú y yo sabemos cuánto puede durar ese «déjame acariciar a este último».

Te veo agachada frente a un conejito, con la mano abierta, esperando a que sea él quien se acerque.

Eso me encanta de ti. Hasta cuando te mueres de ganas de abrazar a una criatura, sabes darle tiempo para que se sienta segura.

A veces me pregunto si sabes cuántas veces hiciste eso mismo conmigo.

Por cierto, mi vida, el último era hace como seis animalitos.`],
["El día que nos casemos",`A veces, cuando me enseñas otra idea para la boda, me quedo callado un segundo de más. Me preocupa que ese silencio te haga pensar que eres tú sola la que está soñando con ese día.

Si pudieras ver lo que pasa por mi cabeza… Ya te he visto de rojo. Ya me he preguntado cómo voy a hacer para decir todo lo que quiero decirte cuando te vea venir hacia mí.

Y, Dios mediante, antes de ese día hay otro que me toca preparar a mí. Llevo un tiempo pensando en cómo hacerte cierta pregunta.

Hasta aquí llegaste, curiosa. Ya te conté demasiado.

Solo quería que supieras que mientras tú me enseñas tus planes, yo también estoy haciendo los míos. Contigo.`],
["Los gemelos",`Sé la ilusión que te hace que nuestros primeros hijos sean gemelos. Yo intento imaginar a dos miniaturas tuyas mirándome muy serias después de hacer juntas algo que, según las dos, nadie hizo.

Aunque con la suerte que tenemos, capaz que el médico nos dice «esperen, que aquí hay otro». Y ahí sí, mi amor, tendremos que volver a contar las sillitas del carro.

Que Dios nos mande lo que Él quiera. Ojalá te conceda ese sueño.

Yo tengo uno más chiquito. Una madrugada, cuando por fin se duerman, quiero buscar tu mano en la oscuridad y apretarla dos veces. Para que sepas, sin despertar a nadie, que estoy aquí. Que hacemos equipo.`],
["Un hogar con mascotas",`En la entrada de nuestra casa va a haber una foto preciosa de los dos. Debajo, un zapato mío sin su pareja. Tengo mis sospechas sobre un perrito blanco que en este momento se hace el dormido.

También habrá un gato que, según tú, solo se iba a quedar una noche. Para cuando leas esto en unos años, por favor, dime si ya recuperé mi lado de la cama.

Me hace feliz imaginar esa casa un poco desordenada. Sobre todo, imaginarte llegando después de un día largo y escuchar cómo se alborota todo el mundo al reconocer tus pasos.

Entre tantas patitas corriendo hacia la puerta, guárdame un huequito. Yo también llevo el día entero esperando que llegues.`],
["Año Nuevo juntos",`Algún 31 de diciembre quiero perderme la cuenta regresiva.

Quiero estar en la cocina contigo, buscando dónde dejamos las copas, y enterarme de que ya es enero porque afuera empiezan a sonar los fuegos artificiales. Darte el primer abrazo del año con las manos todavía mojadas. Tenerte así de cerca.

Hasta que llegue ese diciembre, si a las doce nos toca mirar por ventanas distintas, piensa en esto. En algún lugar, en el mismo instante en que tú deseas que yo esté ahí, yo estoy cerrando los ojos para pedir lo mismo.

Y por un segundo, entre el año que se va y el que empieza, nuestros dos deseos se encuentran a mitad de camino.

Ahí te espero. Como cada año.`]
];
const dedicatoria=`Si llegaste hasta aquí, ya viste cómo me imagino nuestro futuro.

Pero hay algo que me hace todavía más ilusión.

Que un día abramos este libro juntos y me digas qué te gustaría dibujar en la página que sigue.`;
const cielo=[
["Mi amor, ¿te acuerdas de la pregunta que te hice allá abajo?", "pregunta","M55 54H265V190H55Z M55 54L160 139 265 54 M55 190L135 119 M265 190L185 119","firmamento"],
["¿Y a ti quién te escucha?", "escucha","M8 124H77L93 99 111 149 142 41 170 186 195 101 213 124H312","firmamento"],
["Yo me quedé escuchando. Incluso esas veces que dijiste «todo bien» y tardaste un poquito en decir «bien».","un poquito","M160 126C30 0 12 211 160 126C308 41 290 252 160 126Z","aurora"],
["Desde julio has tenido que aprender otra rutina, hacerte entender en otro idioma y encontrar tu lugar lejos de casa.","julio","M14 189L100 67 129 107 182 32 303 189 M69 111L100 126 124 101 M147 82L172 95 189 72 227 94","aurora"],
["Y cuando veo esas alas, pienso en todas las mañanas en que te levantaste sin saber cómo iba a salir el día. Estoy orgulloso de ti, mi vida.","alas","USAF","aurora"],
["Pero déjame contarte algo. Si mañana pudieras quedarte en la cama hasta que se rindan las cinco alarmas…","cinco alarmas","M202 20A100 100 0 1 0 251 191A104 104 0 0 1 202 20Z M243 50L251 75 278 83 251 91 243 116 235 91 208 83 235 75Z","firmamento"],
["…yo te querría igual. Y te guardaría el chocolate caliente.","chocolate","M36 105H133Q130 183 86 183Q39 183 36 105 M134 118Q171 122 129 154 M185 105H282Q279 183 233 183Q187 183 185 105 M282 118Q318 122 277 154 M85 84C60 62 108 56 84 32 M233 84C208 62 256 56 232 32","alba"],
["Si al sentarte conmigo no te sale una sola palabra, también está bien. Te hice un lugar aquí.","lugar","M36 38H284V128H36Z M36 128L11 159H309L284 128 M41 159V201 M279 159V201 M36 82H284 M160 38V128","alba"],
["Porque cuando pienso en el año que viene, lo que más deseo es que un día me digas «ya llegué» y yo pueda abrirte la puerta.","puerta","M37 111L160 17 283 111 M66 89V205H254V89 M132 205V126H188V205 M207 54V28H234V74","firmamento"],
["Y mientras llega ese día, cada vez que necesites que alguien te escuche, aquí estoy. Te amo.","Te amo","M160 210C126 174 22 116 40 59C56 9 124 15 160 72C196 15 264 9 280 59C298 116 194 174 160 210Z","firmamento"],
["Feliz 2027","2027","M8 89Q8 49 37 49Q83 49 58 102L8 173H68 M115 49Q84 49 84 111Q84 173 115 173Q146 173 146 111Q146 49 115 49 M166 89Q166 49 195 49Q241 49 216 102L166 173H226 M243 49H310L254 173","alba"]
];

export {paginas,dedicatoria,cielo}
