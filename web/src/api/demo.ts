/**
 * The demo library: what a visitor who isn't signed in sees and can try, and
 * what the app runs on when no backend is configured (and in tests).
 *
 * It is a backend that lives in the page: every read and write is answered
 * from an in-memory copy of the books below, so nothing reaches the real
 * library and a reload starts over. pomuku's in-page demo serves the table;
 * this file adds the books and what is Georgie's own — the public reads, the
 * call-number IDs and the covers.
 *
 * Thirty books at most, ten each in English, Italian and Spanish, with at least
 * one on the shelf for every theme. The editions are real; the people who own, read and borrow them
 * are invented.
 */
import { demoFetch } from '@lndrstrll/pomuku-data'
import { makeId, NO_ISBN } from '../../../server/src/schema'
import type { Book, Taxonomies } from './types'

/** The invented person a visitor is in the demo; new books start out as theirs. */
export const DEMO_OWNER = 'ada'

const TAXONOMIES: Taxonomies = {
  "zones": [
    {
      "name": "The Reading Room (Living Fiction)",
      "names": {
        "it": "La Sala di Lettura (Narrativa vivente)",
        "es": "La Sala de Lectura (Narrativa viva)"
      },
      "description": "Fiction being written now: contemporary novels and stories grouped by where they come from, plus dystopias and imagined futures",
      "descriptions": {
        "it": "La narrativa che si scrive oggi: romanzi e racconti contemporanei raggruppati per provenienza, più distopie e futuri immaginati",
        "es": "La narrativa que se escribe hoy: novelas y relatos contemporáneos agrupados por procedencia, más distopías y futuros imaginados"
      },
      "marker": "🌐",
      "themes": [
        {
          "name": "Contemporary Fiction — Italian",
          "names": {
            "it": "Narrativa contemporanea — italiana",
            "es": "Narrativa contemporánea — italiana"
          },
          "description": "Novels and stories written in the language spoken in this house",
          "descriptions": {
            "it": "Romanzi e racconti scritti nella lingua che si parla in questa casa",
            "es": "Novelas y relatos escritos en la lengua que se habla en esta casa"
          }
        },
        {
          "name": "Contemporary Fiction — Iberoamerican",
          "names": {
            "it": "Narrativa contemporanea — iberoamericana",
            "es": "Narrativa contemporánea — iberoamericana"
          },
          "description": "Voices from Argentina, Latin America and Spain: the shelf that travelled furthest to get here",
          "descriptions": {
            "it": "Voci dall'Argentina, dall'America Latina e dalla Spagna: lo scaffale che ha viaggiato più a lungo per arrivare qui",
            "es": "Voces de Argentina, América Latina y España: el estante que viajó más lejos para llegar aquí"
          }
        },
        {
          "name": "Contemporary Fiction — Anglophone",
          "names": {
            "it": "Narrativa contemporanea — anglofona",
            "es": "Narrativa contemporánea — anglófona"
          },
          "description": "Fiction written in English, read here in translation or in the original",
          "descriptions": {
            "it": "Narrativa scritta in inglese, letta qui in traduzione o in lingua originale",
            "es": "Narrativa escrita en inglés, leída aquí en traducción o en el original"
          }
        },
        {
          "name": "Contemporary Fiction — Other Languages",
          "names": {
            "it": "Narrativa contemporanea — altre lingue",
            "es": "Narrativa contemporánea — otras lenguas"
          },
          "description": "Everything that reached us through a translator: Korean, Czech, Turkish, Polish and more",
          "descriptions": {
            "it": "Tutto ciò che ci è arrivato attraverso un traduttore: coreano, ceco, turco, polacco e altre lingue",
            "es": "Todo lo que nos llegó a través de un traductor: coreano, checo, turco, polaco y más"
          }
        },
        {
          "name": "Other Worlds & Futures",
          "names": {
            "it": "Altri mondi e futuri",
            "es": "Otros mundos y futuros"
          },
          "description": "Stories set where nobody lives yet: dystopias, alternate histories, futures that might still arrive",
          "descriptions": {
            "it": "Storie ambientate dove nessuno abita ancora: distopie, storie alternative, futuri che potrebbero ancora arrivare",
            "es": "Historias situadas donde nadie vive todavía: distopías, historias alternativas, futuros que aún podrían llegar"
          }
        }
      ]
    },
    {
      "name": "The Old Library (Canon & Antiquity)",
      "names": {
        "it": "Il Fondo Antico (Canone e antichità)",
        "es": "El Fondo Antiguo (Canon y antigüedad)"
      },
      "description": "Books that were already old when we found them: the classics, the epics, and verse",
      "descriptions": {
        "it": "I libri che erano già antichi quando li abbiamo trovati: i classici, i poemi epici e la poesia",
        "es": "Los libros que ya eran antiguos cuando los encontramos: los clásicos, los poemas épicos y la poesía"
      },
      "marker": "🏛️",
      "themes": [
        {
          "name": "Classics & Canon",
          "names": {
            "it": "Classici e canone",
            "es": "Clásicos y canon"
          },
          "description": "Books that were already famous before they arrived here",
          "descriptions": {
            "it": "Libri che erano già famosi prima di arrivare qui",
            "es": "Libros que ya eran famosos antes de llegar aquí"
          }
        },
        {
          "name": "Poetry & Verse",
          "names": {
            "it": "Poesia e versi",
            "es": "Poesía y versos"
          },
          "description": "Lines short enough to read standing up",
          "descriptions": {
            "it": "Versi abbastanza brevi da leggersi in piedi",
            "es": "Versos lo bastante breves para leerse de pie"
          }
        }
      ]
    },
    {
      "name": "The Archive (Witness & Record)",
      "names": {
        "it": "L'Archivio (Testimonianza e documento)",
        "es": "El Archivo (Testimonio y documento)"
      },
      "description": "Accounts of what actually happened: history and geopolitics, diaries and letters, and writing about real places",
      "descriptions": {
        "it": "Racconti di ciò che è realmente accaduto: storia e geopolitica, diari e lettere, e scritture sui luoghi reali",
        "es": "Relatos de lo que realmente ocurrió: historia y geopolítica, diarios y cartas, y escrituras sobre lugares reales"
      },
      "marker": "📰",
      "themes": [
        {
          "name": "History & Geopolitics",
          "names": {
            "it": "Storia e geopolitica",
            "es": "Historia y geopolítica"
          },
          "description": "How the world took its current shape, told by people who studied it",
          "descriptions": {
            "it": "Come il mondo ha preso la forma che ha, raccontato da chi l'ha studiato",
            "es": "Cómo el mundo tomó su forma actual, contado por quienes lo estudiaron"
          }
        },
        {
          "name": "Memoir, Diaries & Letters",
          "names": {
            "it": "Memorie, diari e lettere",
            "es": "Memorias, diarios y cartas"
          },
          "description": "One person's own life, in their own words",
          "descriptions": {
            "it": "La vita di una persona, raccontata con le sue parole",
            "es": "La vida de una persona, contada con sus propias palabras"
          }
        },
        {
          "name": "Travel Writing & Place",
          "names": {
            "it": "Letteratura di viaggio e luoghi",
            "es": "Literatura de viaje y lugares"
          },
          "description": "Going somewhere on the page, with none of the practical advice",
          "descriptions": {
            "it": "Andare in un posto stando sulla pagina, senza nessun consiglio pratico",
            "es": "Ir a algún sitio desde la página, sin ningún consejo práctico"
          }
        },
        {
          "name": "Travel Guides",
          "names": {
            "it": "Guide di viaggio",
            "es": "Guías de viaje"
          },
          "description": "The ones that actually go in the suitcase",
          "descriptions": {
            "it": "Quelle che finiscono davvero in valigia",
            "es": "Las que de verdad acaban en la maleta"
          }
        }
      ]
    },
    {
      "name": "The Studio (Making & Images)",
      "names": {
        "it": "Lo Studio (Fare e immagini)",
        "es": "El Estudio (Hacer e imágenes)"
      },
      "description": "Art as something made: exhibition catalogs and artist books, art history and criticism, architecture and design, zines and comics",
      "descriptions": {
        "it": "L'arte come cosa fatta: cataloghi di mostre e libri d'artista, storia e critica dell'arte, architettura e design, fanzine e fumetti",
        "es": "El arte como cosa hecha: catálogos de exposiciones y libros de artista, historia y crítica del arte, arquitectura y diseño, fanzines y cómics"
      },
      "marker": "📐",
      "themes": [
        {
          "name": "Exhibitions & Artist Books",
          "names": {
            "it": "Mostre e libri d'artista",
            "es": "Exposiciones y libros de artista"
          },
          "description": "What remains after the show comes down",
          "descriptions": {
            "it": "Ciò che resta quando la mostra viene smontata",
            "es": "Lo que queda cuando la exposición se desmonta"
          }
        },
        {
          "name": "Art History & Criticism",
          "names": {
            "it": "Storia e critica dell'arte",
            "es": "Historia y crítica del arte"
          },
          "description": "People explaining, at length, why the work matters",
          "descriptions": {
            "it": "Chi spiega, a lungo, perché l'opera conta",
            "es": "Quienes explican, con detalle, por qué la obra importa"
          }
        },
        {
          "name": "Architecture & Design",
          "names": {
            "it": "Architettura e design",
            "es": "Arquitectura y diseño"
          },
          "description": "Buildings and objects, and the thinking behind their shape",
          "descriptions": {
            "it": "Edifici e oggetti, e il pensiero dietro la loro forma",
            "es": "Edificios y objetos, y el pensamiento detrás de su forma"
          }
        },
        {
          "name": "Zines, Comics & Self-Publishing",
          "names": {
            "it": "Fanzine, fumetti e autoproduzioni",
            "es": "Fanzines, cómics y autoedición"
          },
          "description": "Printed by whoever made it: comics, fanzines, short runs, things handed over in person",
          "descriptions": {
            "it": "Stampato da chi l'ha fatto: fumetti, fanzine, tirature brevi, cose passate di mano in mano",
            "es": "Impreso por quien lo hizo: cómics, fanzines, tiradas cortas, cosas entregadas en mano"
          }
        }
      ]
    },
    {
      "name": "The Commons (Power & Collective Life)",
      "names": {
        "it": "Il Comune (Potere e vita collettiva)",
        "es": "El Común (Poder y vida colectiva)"
      },
      "description": "How we live together and who decides: political theory and utopia, activism and dissent",
      "descriptions": {
        "it": "Come viviamo insieme e chi decide: teoria politica e utopia, attivismo e dissenso",
        "es": "Cómo vivimos juntos y quién decide: teoría política y utopía, activismo y disidencia"
      },
      "marker": "✊",
      "themes": [
        {
          "name": "Political Theory & Utopia",
          "names": {
            "it": "Teoria politica e utopia",
            "es": "Teoría política y utopía"
          },
          "description": "Proposals for how things could be arranged instead",
          "descriptions": {
            "it": "Proposte su come le cose potrebbero essere organizzate altrimenti",
            "es": "Propuestas sobre cómo podrían organizarse las cosas de otro modo"
          }
        },
        {
          "name": "Activism & Dissent",
          "names": {
            "it": "Attivismo e dissenso",
            "es": "Activismo y disidencia"
          },
          "description": "People who refused, and then wrote about it",
          "descriptions": {
            "it": "Chi ha detto no, e poi l'ha scritto",
            "es": "Quienes dijeron no, y luego lo escribieron"
          }
        }
      ]
    },
    {
      "name": "The Self (Inner Life & Memory)",
      "names": {
        "it": "Il Sé (Vita interiore e memoria)",
        "es": "El Yo (Vida interior y memoria)"
      },
      "description": "The questions you ask alone: philosophy of existence, belief and inner practice",
      "descriptions": {
        "it": "Le domande che ci si fa da soli: filosofia dell'esistenza, fede e pratica interiore",
        "es": "Las preguntas que uno se hace a solas: filosofía de la existencia, fe y práctica interior"
      },
      "marker": "🕯️",
      "themes": [
        {
          "name": "Philosophy of Existence",
          "names": {
            "it": "Filosofia dell'esistenza",
            "es": "Filosofía de la existencia"
          },
          "description": "Being alive, treated as a problem worth thinking through",
          "descriptions": {
            "it": "Essere vivi, trattato come un problema che vale la pena pensare fino in fondo",
            "es": "Estar vivo, tratado como un problema que vale la pena pensar a fondo"
          }
        },
        {
          "name": "Belief, Faith & Inner Practice",
          "names": {
            "it": "Fede e pratica interiore",
            "es": "Fe y práctica interior"
          },
          "description": "Books that ask for faith rather than agreement",
          "descriptions": {
            "it": "Libri che chiedono fede più che consenso",
            "es": "Libros que piden fe más que acuerdo"
          }
        }
      ]
    },
    {
      "name": "The Machine (Systems & Signals)",
      "names": {
        "it": "La Macchina (Sistemi e segnali)",
        "es": "La Máquina (Sistemas y señales)"
      },
      "description": "Systems that run without us: science and the cosmos, sound and music, digital and media theory",
      "descriptions": {
        "it": "I sistemi che funzionano senza di noi: scienza e cosmo, suono e musica, teoria digitale e dei media",
        "es": "Los sistemas que funcionan sin nosotros: ciencia y cosmos, sonido y música, teoría digital y de los medios"
      },
      "marker": "⚙️",
      "themes": [
        {
          "name": "Science & Cosmos",
          "names": {
            "it": "Scienza e cosmo",
            "es": "Ciencia y cosmos"
          },
          "description": "Time, matter, memory and the universe, explained for people who aren't physicists",
          "descriptions": {
            "it": "Tempo, materia, memoria e universo, spiegati a chi non è fisico",
            "es": "Tiempo, materia, memoria y universo, explicados para quien no es físico"
          }
        },
        {
          "name": "Sound & Music",
          "names": {
            "it": "Suono e musica",
            "es": "Sonido y música"
          },
          "description": "Listening treated as a discipline: noise, silence, and the people who made both",
          "descriptions": {
            "it": "L'ascolto trattato come disciplina: rumore, silenzio, e chi ha fatto entrambi",
            "es": "La escucha tratada como disciplina: ruido, silencio, y quienes hicieron ambos"
          }
        },
        {
          "name": "Digital & Media Theory",
          "names": {
            "it": "Teoria digitale e dei media",
            "es": "Teoría digital y de los medios"
          },
          "description": "What screens and networks are doing to us, argued rather than reported",
          "descriptions": {
            "it": "Cosa ci stanno facendo schermi e reti, argomentato più che raccontato",
            "es": "Qué nos están haciendo las pantallas y las redes, argumentado más que narrado"
          }
        }
      ]
    },
    {
      "name": "The Workshop (Skills & Instruments)",
      "names": {
        "it": "L'Officina (Abilità e strumenti)",
        "es": "El Taller (Habilidades e instrumentos)"
      },
      "description": "Books you use with your hands: manuals, craft and cooking, language and reference",
      "descriptions": {
        "it": "I libri che si usano con le mani: manuali, artigianato e cucina, lingue e consultazione",
        "es": "Los libros que se usan con las manos: manuales, artesanía y cocina, lenguas y consulta"
      },
      "marker": "🧵",
      "themes": [
        {
          "name": "Manuals, Craft & Cooking",
          "names": {
            "it": "Manuali, artigianato e cucina",
            "es": "Manuales, artesanía y cocina"
          },
          "description": "Instructions to follow with your hands already dirty",
          "descriptions": {
            "it": "Istruzioni da seguire con le mani già sporche",
            "es": "Instrucciones para seguir con las manos ya sucias"
          }
        },
        {
          "name": "Language & Reference",
          "names": {
            "it": "Lingue e consultazione",
            "es": "Lenguas y consulta"
          },
          "description": "Books you open at one page and close again",
          "descriptions": {
            "it": "Libri che si aprono a una pagina e si richiudono",
            "es": "Libros que se abren en una página y se cierran otra vez"
          }
        }
      ]
    }
  ],
  "themeToZone": {
    "Contemporary Fiction — Italian": "The Reading Room (Living Fiction)",
    "Contemporary Fiction — Iberoamerican": "The Reading Room (Living Fiction)",
    "Contemporary Fiction — Anglophone": "The Reading Room (Living Fiction)",
    "Contemporary Fiction — Other Languages": "The Reading Room (Living Fiction)",
    "Other Worlds & Futures": "The Reading Room (Living Fiction)",
    "Classics & Canon": "The Old Library (Canon & Antiquity)",
    "Poetry & Verse": "The Old Library (Canon & Antiquity)",
    "History & Geopolitics": "The Archive (Witness & Record)",
    "Memoir, Diaries & Letters": "The Archive (Witness & Record)",
    "Travel Writing & Place": "The Archive (Witness & Record)",
    "Travel Guides": "The Archive (Witness & Record)",
    "Exhibitions & Artist Books": "The Studio (Making & Images)",
    "Art History & Criticism": "The Studio (Making & Images)",
    "Architecture & Design": "The Studio (Making & Images)",
    "Zines, Comics & Self-Publishing": "The Studio (Making & Images)",
    "Political Theory & Utopia": "The Commons (Power & Collective Life)",
    "Activism & Dissent": "The Commons (Power & Collective Life)",
    "Philosophy of Existence": "The Self (Inner Life & Memory)",
    "Belief, Faith & Inner Practice": "The Self (Inner Life & Memory)",
    "Science & Cosmos": "The Machine (Systems & Signals)",
    "Sound & Music": "The Machine (Systems & Signals)",
    "Digital & Media Theory": "The Machine (Systems & Signals)",
    "Manuals, Craft & Cooking": "The Workshop (Skills & Instruments)",
    "Language & Reference": "The Workshop (Skills & Instruments)"
  },
  "owners": ["ada", "bruno", "celia"],
  "languages": ["English", "Italian", "Spanish"],
  "ownerMarkers": { "ada": "🦉", "bruno": "🐻", "celia": "🐈" },
  "users": ["ada", "bruno", "celia"]
}

/** A cover on Open Library, by its number there (an ISBN can lead to another printing's). */
const cover = (id: number) => `https://covers.openlibrary.org/b/id/${id}-M.jpg`

type DemoBook = Omit<Book, 'zone'>

/** Fills in what most of the books share. Unless it says otherwise, a book is in the language it was written in. */
function book(fields: Partial<DemoBook> & Pick<DemoBook, 'title' | 'author' | 'year' | 'language'>): DemoBook {
  return {
    id: makeId(fields.title, fields.author, fields.year),
    yearPrecision: '',
    publisher: '',
    isbn: NO_ISBN,
    originalLanguage: fields.language[0] ?? '',
    coverUrl: '',
    theme: '',
    owner: '',
    referenceUrl: '',
    readBy: [],
    borrowed: false,
    borrowerName: '',
    loanDate: '',
    exchangeStatus: '',
    exchangeNote: '',
    exchangeLink: '',
    archived: false,
    ...fields,
  }
}

export const DEMO_BOOKS: DemoBook[] = [
  book({ title: 'Hamlet', author: 'William Shakespeare', year: 2024, publisher: 'Penguin Books', isbn: '9780241682098', language: ['English'], coverUrl: cover(15134784), theme: 'Classics & Canon', owner: 'ada', readBy: ['ada', 'bruno'] }),
  book({ title: 'Frankenstein', author: 'Mary Shelley', year: 2018, publisher: 'Penguin Books', isbn: '9780143131847', language: ['English'], coverUrl: cover(11466753), theme: 'Other Worlds & Futures', owner: 'celia', readBy: ['celia'], borrowed: true, borrowerName: 'percy', loanDate: '2026-10-31' }),
  book({ title: 'Anarchism and Other Essays', author: 'Emma Goldman', year: 1969, publisher: 'Dover Publications', isbn: '0486224848', language: ['English'], coverUrl: cover(6289488), theme: 'Activism & Dissent', owner: 'bruno', readBy: ['bruno'] }),
  book({ title: 'Nineteen Eighty-Four', author: 'George Orwell', year: 2015, publisher: 'Penguin Books', isbn: '9780143425809', language: ['English'], coverUrl: cover(15257423), theme: 'Other Worlds & Futures', owner: 'ada, bruno', readBy: ['ada', 'bruno', 'celia'] }),
  book({ title: 'Homage to Catalonia', author: 'George Orwell', year: 2000, publisher: 'Penguin Books', isbn: '9780141183053', language: ['English'], coverUrl: cover(7282177), theme: 'History & Geopolitics', owner: 'bruno', readBy: [], exchangeStatus: 'offered' }),
  book({ title: 'A Room of One’s Own', author: 'Virginia Woolf', year: 2002, publisher: 'Penguin Books', isbn: '9780141183534', language: ['English'], coverUrl: cover(107866), theme: 'Philosophy of Existence', owner: 'ada', readBy: ['ada'] }),
  book({ title: 'Beloved', author: 'Toni Morrison', year: 2004, publisher: 'Vintage International', isbn: '1400033411', language: ['English'], coverUrl: cover(15169554), theme: 'Contemporary Fiction — Anglophone', owner: 'ada', readBy: [] }),
  book({ title: 'Venice for Pleasure', author: 'J. G. Links', year: 2000, publisher: 'Pallas Athene', isbn: '9781873429402', language: ['English'], coverUrl: cover(922144), theme: 'Travel Guides', owner: 'celia', readBy: ['celia'] }),
  book({ title: 'Grapefruit', author: 'Yoko Ono', year: 2000, publisher: 'Simon & Schuster', isbn: '0743201108', language: ['English'], coverUrl: cover(471152), theme: 'Exhibitions & Artist Books', owner: 'ada', readBy: ['ada', 'celia'] }),
  book({ title: 'Silence', author: 'John Cage', year: 1973, publisher: 'Marion Boyars', isbn: '9780714510439', language: ['English'], coverUrl: cover(452775), theme: 'Sound & Music', owner: 'bruno', readBy: [] }),
  book({ title: 'La Divina Commedia', author: 'Dante Alighieri', year: 2008, publisher: 'Le Lettere', isbn: '9788860871251', language: ['Italian'], coverUrl: cover(14314012), theme: 'Poetry & Verse', owner: 'bruno', readBy: ['bruno'] }),
  book({ title: 'Lessico famigliare', author: 'Natalia Ginzburg', year: 1999, publisher: 'Einaudi', isbn: '9788806174293', language: ['Italian'], coverUrl: cover(8366771), theme: 'Memoir, Diaries & Letters', owner: 'ada', readBy: ['ada', 'celia'] }),
  book({ title: 'Un uomo', author: 'Oriana Fallaci', year: 1993, publisher: 'Rizzoli', isbn: '8817453749', language: ['Italian'], coverUrl: cover(7099824), theme: 'Activism & Dissent', owner: 'bruno', readBy: [] }),
  book({ title: 'Il nome della rosa', author: 'Umberto Eco', year: 2018, publisher: 'Bompiani', isbn: '9788845296833', language: ['Italian'], coverUrl: cover(12587839), theme: 'Contemporary Fiction — Italian', owner: 'ada, celia', readBy: ['ada'] }),
  book({ title: 'Apocalittici e integrati', author: 'Umberto Eco', year: 1984, publisher: 'Bompiani', isbn: '9788845220265', language: ['Italian'], coverUrl: cover(9269453), theme: 'Digital & Media Theory', owner: 'bruno', readBy: ['bruno'] }),
  book({ title: 'Storia della bellezza', author: 'Umberto Eco', year: 2004, publisher: 'Bompiani', isbn: '8845232492', language: ['Italian'], coverUrl: cover(7089035), theme: 'Art History & Criticism', owner: 'ada', readBy: [] }),
  book({ title: 'Cristo si è fermato a Eboli', author: 'Carlo Levi', year: 2005, publisher: 'Einaudi', isbn: '9788806204716', language: ['Italian'], coverUrl: cover(10795707), theme: 'Travel Writing & Place', owner: 'celia', readBy: ['ada', 'celia'] }),
  book({ title: 'Da cosa nasce cosa', author: 'Bruno Munari', year: 2010, publisher: 'Laterza', isbn: '9788842051176', language: ['Italian'], coverUrl: cover(9115372), theme: 'Architecture & Design', owner: 'ada', readBy: ['ada'] }),
  book({ title: 'Dialogo sopra i due massimi sistemi del mondo', author: 'Galileo Galilei', year: 1988, publisher: 'Studio Tesi', isbn: '8876921109', language: ['Italian'], coverUrl: cover(5295154), theme: 'Science & Cosmos', owner: 'bruno', readBy: [] }),
  book({ title: 'La scienza in cucina e l’arte di mangiar bene', author: 'Pellegrino Artusi', year: 2018, publisher: 'Giunti', isbn: '9788809869455', language: ['Italian'], coverUrl: cover(14577485), theme: 'Manuals, Craft & Cooking', owner: 'celia', readBy: ['bruno', 'celia'] }),
  book({ title: 'Don Quijote de la Mancha', author: 'Miguel de Cervantes', year: 2010, publisher: 'Vintage Español', isbn: '9780307475411', language: ['Spanish'], coverUrl: cover(7508965), theme: 'Classics & Canon', owner: 'ada', readBy: ['bruno'] }),
  book({ title: 'Ficciones', author: 'Jorge Luis Borges', year: 2011, publisher: 'Debolsillo', isbn: '9788499089508', language: ['Spanish'], coverUrl: cover(6956140), theme: 'Contemporary Fiction — Iberoamerican', owner: 'bruno', readBy: ['ada', 'bruno'] }),
  book({ title: 'Nuestra parte de noche', author: 'Mariana Enríquez', year: 2019, publisher: 'Anagrama', isbn: '9788433998859', language: ['Spanish'], coverUrl: cover(10239068), theme: 'Contemporary Fiction — Iberoamerican', owner: 'celia', readBy: ['celia'] }),
  book({ title: 'Mandíbula', author: 'Mónica Ojeda', year: 2018, publisher: 'Candaya', isbn: '9788415934493', language: ['Spanish'], coverUrl: cover(8150227), theme: 'Contemporary Fiction — Iberoamerican', owner: 'celia', readBy: [] }),
  book({ title: 'Cien años de soledad', author: 'Gabriel García Márquez', year: 2007, publisher: 'Alfaguara', isbn: '9788420471839', language: ['Spanish'], coverUrl: cover(15772678), theme: 'Contemporary Fiction — Iberoamerican', owner: 'ada', readBy: ['ada', 'bruno'], archived: true }),
  book({ title: 'Las venas abiertas de América Latina', author: 'Eduardo Galeano', year: 2007, publisher: 'Siglo XXI', isbn: '9788432311451', language: ['Spanish'], coverUrl: cover(15205244), theme: 'Political Theory & Utopia', owner: 'bruno', readBy: ['bruno'] }),
  book({ title: 'La metamorfosis', author: 'Franz Kafka', year: 2009, publisher: 'Akal', isbn: '9788446030751', language: ['Spanish'], originalLanguage: 'German', coverUrl: cover(13556909), theme: 'Contemporary Fiction — Other Languages', owner: 'ada', readBy: ['ada', 'bruno'] }),
  book({ title: 'Libro de la vida', author: 'Teresa de Jesús', year: 2014, publisher: 'Cátedra', isbn: '9788437601816', language: ['Spanish'], coverUrl: cover(7385155), theme: 'Belief, Faith & Inner Practice', owner: 'celia', readBy: [] }),
  book({ title: 'Mafalda 1', author: 'Quino', year: 2006, publisher: 'Ediciones de la Flor', isbn: '9789505156016', language: ['Spanish'], coverUrl: cover(1052079), theme: 'Zines, Comics & Self-Publishing', owner: 'bruno', readBy: ['ada', 'bruno', 'celia'] }),
  book({ title: 'El dardo en la palabra', author: 'Fernando Lázaro Carreter', year: 2004, publisher: 'Debolsillo', isbn: '9788497592802', language: ['Spanish'], coverUrl: cover(9149437), theme: 'Language & Reference', owner: 'ada', readBy: [] }),
]

/** A little past activity, as the backend's log would tell it (newest first), so the page isn't empty. */
function sampleHistory() {
  const entry = (seq: number, daysAgo: number, actor: string, action: string, label: string, changes: string) => ({
    seq,
    at: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
    actor,
    action,
    entity: 'books',
    entityId: DEMO_BOOKS.find((item) => item.title === label)?.id ?? '',
    label,
    changes,
  })
  return [
    entry(5, 1, 'bruno', 'update', 'Homage to Catalonia', 'exchangeStatus:  → offered'),
    entry(4, 4, 'celia', 'update', 'Frankenstein', 'borrowed: false → true; borrowerName:  → percy'),
    entry(3, 9, 'ada', 'update', 'Cien años de soledad', 'archived: false → true'),
    entry(2, 15, 'ada', 'update', 'Ficciones', 'readBy: bruno → ada, bruno'),
    entry(1, 21, 'celia', 'create', 'Mandíbula', 'title: Mandíbula; author: Mónica Ojeda; year: 2018'),
  ]
}

/** A fresh demo backend, as a stand-in for `fetch`. */
export function demoBackend(): typeof fetch {
  const history = sampleHistory()
  const demo = demoFetch({
    tables: { books: DEMO_BOOKS.map((item) => ({ ...item })) },
    routes: {
      '/catalog': (tables) => ({ rows: tables.books!.filter((item) => !item.archived) }),
      '/taxonomies': { taxonomies: TAXONOMIES },
      '/history': { entries: history },
    },
  })
  const json = (method: string, body: unknown): RequestInit => ({ method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

  return async (input, init) => {
    const request = new Request(input, init)
    if (request.method !== 'POST') return demo(request)

    // Saving a cover: there is no cover host, so the book keeps the address or the photo itself.
    const saving = /^(.*\/books\/[^/]+)\/cover$/.exec(request.url)
    if (saving) {
      const source = (await request.json()) as { url?: string; image?: string; contentType?: string }
      return demo(saving[1]!, json('PATCH', { coverUrl: source.url ?? `data:${source.contentType};base64,${source.image}` }))
    }

    // A new book gets its call-number ID, never one already in use.
    if (!new URL(request.url).pathname.endsWith('/books')) return demo(request)
    const fields = (await request.json()) as { title?: string; author?: string; year?: number | null }
    const { rows } = (await (await demo(request.url)).json()) as { rows: { id: string }[] }
    const used = new Set(rows.map((row) => row.id))
    const base = makeId(fields.title ?? '', fields.author, fields.year)
    let id = base
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    return demo(request.url, json('POST', { ...fields, id }))
  }
}
