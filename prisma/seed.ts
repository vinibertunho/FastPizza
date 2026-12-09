import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Valores em centavos. Fonte: Cardapiojun26Fast.pdf, paginas 2 a 8.
type Registro = {
  categoria: string;
  codigo: string | null;
  nome: string;
  descricao: string | null;
  ingredientes: string[];
  variantes: { nome: string; preco: number }[];
};

const cardapio: Registro[] = [
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "01",
    "nome": "Alho E Óleo",
    "descricao": "Mussarela, manjericão, alho frito, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 3850
      },
      {
        "nome": "GRANDE",
        "preco": 5500
      }
    ],
    "ingredientes": [
      "Mussarela",
      "manjericão",
      "alho frito",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "02",
    "nome": "Atum",
    "descricao": "Mussarela, atum, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4690
      },
      {
        "nome": "GRANDE",
        "preco": 6700
      }
    ],
    "ingredientes": [
      "Mussarela",
      "atum",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "03",
    "nome": "Atum Especial",
    "descricao": "Mussarela, atum, palmito, catupiry, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4900
      },
      {
        "nome": "GRANDE",
        "preco": 7000
      }
    ],
    "ingredientes": [
      "Mussarela",
      "atum",
      "palmito",
      "catupiry",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "04",
    "nome": "Aliche",
    "descricao": "Mussarela, aliche, tomate, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4620
      },
      {
        "nome": "GRANDE",
        "preco": 6600
      }
    ],
    "ingredientes": [
      "Mussarela",
      "aliche",
      "tomate",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "05",
    "nome": "Bacon",
    "descricao": "Mussarela, bacon, cebola, ovo, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4340
      },
      {
        "nome": "GRANDE",
        "preco": 6200
      }
    ],
    "ingredientes": [
      "Mussarela",
      "bacon",
      "cebola",
      "ovo",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "06",
    "nome": "Calabresa",
    "descricao": "Mussarela, calabresa, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4340
      },
      {
        "nome": "GRANDE",
        "preco": 6200
      }
    ],
    "ingredientes": [
      "Mussarela",
      "calabresa",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "07",
    "nome": "Catupiry",
    "descricao": "Mussarela, catupiry, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4340
      },
      {
        "nome": "GRANDE",
        "preco": 6200
      }
    ],
    "ingredientes": [
      "Mussarela",
      "catupiry",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "08",
    "nome": "Champignon",
    "descricao": "Mussarela, champignon, bacon, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4410
      },
      {
        "nome": "GRANDE",
        "preco": 6300
      }
    ],
    "ingredientes": [
      "Mussarela",
      "champignon",
      "bacon",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "09",
    "nome": "Creme De Milho",
    "descricao": "Mussarela, creme de milho, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4270
      },
      {
        "nome": "GRANDE",
        "preco": 6100
      }
    ],
    "ingredientes": [
      "Mussarela",
      "creme de milho",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "10",
    "nome": "Milho Com Catupiry",
    "descricao": "Mussarela, milho, tomate, catupiry, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4410
      },
      {
        "nome": "GRANDE",
        "preco": 6300
      }
    ],
    "ingredientes": [
      "Mussarela",
      "milho",
      "tomate",
      "catupiry",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "11",
    "nome": "Escarola",
    "descricao": "Mussarela, presunto, escarola, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4060
      },
      {
        "nome": "GRANDE",
        "preco": 5800
      }
    ],
    "ingredientes": [
      "Mussarela",
      "presunto",
      "escarola",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "12",
    "nome": "Frango",
    "descricao": "Mussarela, frango desfiado, tomate, milho, cebola, azeitona e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4340
      },
      {
        "nome": "GRANDE",
        "preco": 6200
      }
    ],
    "ingredientes": [
      "Mussarela",
      "frango desfiado",
      "tomate",
      "milho",
      "cebola",
      "azeitona",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "13",
    "nome": "Frango Com Catupiry",
    "descricao": "Mussarela, frango desfiado, tomate, milho, catupiry, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4550
      },
      {
        "nome": "GRANDE",
        "preco": 6500
      }
    ],
    "ingredientes": [
      "Mussarela",
      "frango desfiado",
      "tomate",
      "milho",
      "catupiry",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "14",
    "nome": "Lombo Canadense",
    "descricao": "Mussarela, lombinho canadense, cebola, catupiry, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4620
      },
      {
        "nome": "GRANDE",
        "preco": 6600
      }
    ],
    "ingredientes": [
      "Mussarela",
      "lombinho canadense",
      "cebola",
      "catupiry",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "15",
    "nome": "Mussarela",
    "descricao": "Mussarela, tomate, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 3850
      },
      {
        "nome": "GRANDE",
        "preco": 5500
      }
    ],
    "ingredientes": [
      "Mussarela",
      "tomate",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "16",
    "nome": "Napolitana",
    "descricao": "Mussarela, tomate, parmesão, manjericão, alho frito, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4060
      },
      {
        "nome": "GRANDE",
        "preco": 5800
      }
    ],
    "ingredientes": [
      "Mussarela",
      "tomate",
      "parmesão",
      "manjericão",
      "alho frito",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "17",
    "nome": "Palmito",
    "descricao": "Mussarela, palmito, ovo, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4200
      },
      {
        "nome": "GRANDE",
        "preco": 6000
      }
    ],
    "ingredientes": [
      "Mussarela",
      "palmito",
      "ovo",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "18",
    "nome": "Palmito Especial",
    "descricao": "Mussarela, palmito, milho, catupiry, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4480
      },
      {
        "nome": "GRANDE",
        "preco": 6400
      }
    ],
    "ingredientes": [
      "Mussarela",
      "palmito",
      "milho",
      "catupiry",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "19",
    "nome": "Portuguesa Especial (Cobertura Mussarela)",
    "descricao": "Mussarela, presunto, calabresa, ervilha, palmito, ovo, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4690
      },
      {
        "nome": "GRANDE",
        "preco": 6700
      }
    ],
    "ingredientes": [
      "Mussarela",
      "presunto",
      "calabresa",
      "ervilha",
      "palmito",
      "ovo",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "20",
    "nome": "Mussalone",
    "descricao": "Mussarela, provolone, tomate, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 3990
      },
      {
        "nome": "GRANDE",
        "preco": 5700
      }
    ],
    "ingredientes": [
      "Mussarela",
      "provolone",
      "tomate",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "21",
    "nome": "Mussarunto",
    "descricao": "Mussarela, presunto, tomate, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 3990
      },
      {
        "nome": "GRANDE",
        "preco": 5700
      }
    ],
    "ingredientes": [
      "Mussarela",
      "presunto",
      "tomate",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "22",
    "nome": "Quatro Queijos",
    "descricao": "Mussarela, gorgonzola, catupiry, provolone, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4760
      },
      {
        "nome": "GRANDE",
        "preco": 6800
      }
    ],
    "ingredientes": [
      "Mussarela",
      "gorgonzola",
      "catupiry",
      "provolone",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "23",
    "nome": "Romana",
    "descricao": "Mussarela, aliche, tomate, parmesão, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4690
      },
      {
        "nome": "GRANDE",
        "preco": 6700
      }
    ],
    "ingredientes": [
      "Mussarela",
      "aliche",
      "tomate",
      "parmesão",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "24",
    "nome": "Portalho",
    "descricao": "Mussarela, calabresa, bacon, cebola, alho frito, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4550
      },
      {
        "nome": "GRANDE",
        "preco": 6500
      }
    ],
    "ingredientes": [
      "Mussarela",
      "calabresa",
      "bacon",
      "cebola",
      "alho frito",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "25",
    "nome": "Milão",
    "descricao": "Mussarela, presunto, calabresa, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4410
      },
      {
        "nome": "GRANDE",
        "preco": 6300
      }
    ],
    "ingredientes": [
      "Mussarela",
      "presunto",
      "calabresa",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "26",
    "nome": "Atlântica",
    "descricao": "Mussarela, atum, tomate, manjericão, cebola, parmesão, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4760
      },
      {
        "nome": "GRANDE",
        "preco": 6800
      }
    ],
    "ingredientes": [
      "Mussarela",
      "atum",
      "tomate",
      "manjericão",
      "cebola",
      "parmesão",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "27",
    "nome": "Bahiana",
    "descricao": "Mussarela, calabresa moída, ervilha, cebola, pimenta calabresa, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4340
      },
      {
        "nome": "GRANDE",
        "preco": 6200
      }
    ],
    "ingredientes": [
      "Mussarela",
      "calabresa moída",
      "ervilha",
      "cebola",
      "pimenta calabresa",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "28",
    "nome": "Veneza",
    "descricao": "Mussarela, presunto, ricota, catupiry, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4550
      },
      {
        "nome": "GRANDE",
        "preco": 6500
      }
    ],
    "ingredientes": [
      "Mussarela",
      "presunto",
      "ricota",
      "catupiry",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "29",
    "nome": "Siciliana",
    "descricao": "Mussarela, presunto, champignon, bacon, tomate, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4620
      },
      {
        "nome": "GRANDE",
        "preco": 6600
      }
    ],
    "ingredientes": [
      "Mussarela",
      "presunto",
      "champignon",
      "bacon",
      "tomate",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "30",
    "nome": "Toscana",
    "descricao": "Mussarela, calabresa, palmito, tomate, alho frito, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4620
      },
      {
        "nome": "GRANDE",
        "preco": 6600
      }
    ],
    "ingredientes": [
      "Mussarela",
      "calabresa",
      "palmito",
      "tomate",
      "alho frito",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "31",
    "nome": "Brócolis",
    "descricao": "Mussarela, brócolis, catupiry, bacon, alho frito, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4620
      },
      {
        "nome": "GRANDE",
        "preco": 6600
      }
    ],
    "ingredientes": [
      "Mussarela",
      "brócolis",
      "catupiry",
      "bacon",
      "alho frito",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "32",
    "nome": "Vegetariana",
    "descricao": "Mussarela, pimentão, champignon, tomate, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4270
      },
      {
        "nome": "GRANDE",
        "preco": 6100
      }
    ],
    "ingredientes": [
      "Mussarela",
      "pimentão",
      "champignon",
      "tomate",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "33",
    "nome": "Marguerita",
    "descricao": "Mussarela, tomate, manjericão, parmesão, azeitona e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 3990
      },
      {
        "nome": "GRANDE",
        "preco": 5700
      }
    ],
    "ingredientes": [
      "Mussarela",
      "tomate",
      "manjericão",
      "parmesão",
      "azeitona",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "34",
    "nome": "O Cliente (6 Ingredientes)",
    "descricao": "6 ingredientes. Exceto: camarão, tomate seco, mussarela de búfala, bacalhau, filé mignon, carne seca, presunto Parma e brie",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 5460
      },
      {
        "nome": "GRANDE",
        "preco": 7800
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "35",
    "nome": "Ao Pizzaiolo",
    "descricao": "Mussarela, frango desfiado, provolone, catupiry, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4620
      },
      {
        "nome": "GRANDE",
        "preco": 6600
      }
    ],
    "ingredientes": [
      "Mussarela",
      "frango desfiado",
      "provolone",
      "catupiry",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "CALZONE",
    "codigo": "36",
    "nome": "Calzone",
    "descricao": "Exceto: camarão, tomate seco, mussarela de búfala, bacalhau, filé mignon, presunto Parma, carne seca e brie",
    "variantes": [
      {
        "nome": "GRANDE",
        "preco": 6000
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "38",
    "nome": "Frango Com Salada",
    "descricao": "Frango desfiado, pimentão, milho, ervilha, tomate, cebola, cobertura mussarela, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4480
      },
      {
        "nome": "GRANDE",
        "preco": 6400
      }
    ],
    "ingredientes": [
      "Frango desfiado",
      "pimentão",
      "milho",
      "ervilha",
      "tomate",
      "cebola",
      "cobertura mussarela",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_DOCES",
    "codigo": "39",
    "nome": "Chocolate",
    "descricao": "Mussarela e chocolate",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 3150
      },
      {
        "nome": "GRANDE",
        "preco": 4500
      }
    ],
    "ingredientes": [
      "Mussarela",
      "chocolate"
    ]
  },
  {
    "categoria": "PIZZAS_DOCES",
    "codigo": "40",
    "nome": "Banana",
    "descricao": "Mussarela, banana, canela em pó e caramelo",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 3150
      },
      {
        "nome": "GRANDE",
        "preco": 4500
      }
    ],
    "ingredientes": [
      "Mussarela",
      "banana",
      "canela em pó",
      "caramelo"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "41",
    "nome": "A Moda Fast Pizza",
    "descricao": "Mussarela, frango desfiado, lombinho, palmito, milho, champignon, manjericão, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4760
      },
      {
        "nome": "GRANDE",
        "preco": 6800
      }
    ],
    "ingredientes": [
      "Mussarela",
      "frango desfiado",
      "lombinho",
      "palmito",
      "milho",
      "champignon",
      "manjericão",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "43",
    "nome": "Milho Verde",
    "descricao": "Mussarela, milho, tomate, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 3990
      },
      {
        "nome": "GRANDE",
        "preco": 5700
      }
    ],
    "ingredientes": [
      "Mussarela",
      "milho",
      "tomate",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "BORDAS",
    "codigo": "44",
    "nome": "Cheddar",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1600
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "BORDAS",
    "codigo": "45",
    "nome": "Calabresa",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "BORDAS",
    "codigo": "46",
    "nome": "Catupiry",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "BORDAS",
    "codigo": "47",
    "nome": "Creme de milho",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "48",
    "nome": "Autêntica",
    "descricao": "Mussarela de búfala, manjericão, parmesão, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4620
      },
      {
        "nome": "GRANDE",
        "preco": 6600
      }
    ],
    "ingredientes": [
      "Mussarela de búfala",
      "manjericão",
      "parmesão",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "49",
    "nome": "Rúcula",
    "descricao": "Mussarela de búfala, tomate seco, rúcula, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4830
      },
      {
        "nome": "GRANDE",
        "preco": 6900
      }
    ],
    "ingredientes": [
      "Mussarela de búfala",
      "tomate seco",
      "rúcula",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "50",
    "nome": "Paraiso",
    "descricao": "Mussarela de búfala, tomate seco, bacon, rúcula, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4970
      },
      {
        "nome": "GRANDE",
        "preco": 7100
      }
    ],
    "ingredientes": [
      "Mussarela de búfala",
      "tomate seco",
      "bacon",
      "rúcula",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "51",
    "nome": "Bacalhau",
    "descricao": "Mussarela, bacalhau, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 5110
      },
      {
        "nome": "GRANDE",
        "preco": 7300
      }
    ],
    "ingredientes": [
      "Mussarela",
      "bacalhau",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "52",
    "nome": "Camarão",
    "descricao": "Mussarela, camarão, catupiry, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 5810
      },
      {
        "nome": "GRANDE",
        "preco": 8300
      }
    ],
    "ingredientes": [
      "Mussarela",
      "camarão",
      "catupiry",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "53",
    "nome": "Exclusiva",
    "descricao": "Catupiry, calabresa moída, parmesão, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4340
      },
      {
        "nome": "GRANDE",
        "preco": 6200
      }
    ],
    "ingredientes": [
      "Catupiry",
      "calabresa moída",
      "parmesão",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "54",
    "nome": "Peperoni",
    "descricao": "Mussarela, peperoni, tomate, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4900
      },
      {
        "nome": "GRANDE",
        "preco": 7000
      }
    ],
    "ingredientes": [
      "Mussarela",
      "peperoni",
      "tomate",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "55",
    "nome": "Alho Poró",
    "descricao": "Mussarela, palmito, alho poró, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4200
      },
      {
        "nome": "GRANDE",
        "preco": 6000
      }
    ],
    "ingredientes": [
      "Mussarela",
      "palmito",
      "alho poró",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "56",
    "nome": "Berinjela",
    "descricao": "Mussarela, berinjela da casa, pimentão, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4200
      },
      {
        "nome": "GRANDE",
        "preco": 6000
      }
    ],
    "ingredientes": [
      "Mussarela",
      "berinjela da casa",
      "pimentão",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "57",
    "nome": "Filé Mignon",
    "descricao": "Mussarela, filé mignon, manjericão, parmesão, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 5600
      },
      {
        "nome": "GRANDE",
        "preco": 8000
      }
    ],
    "ingredientes": [
      "Mussarela",
      "filé mignon",
      "manjericão",
      "parmesão",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "58",
    "nome": "Peito De Peru",
    "descricao": "Mussarela, peito de peru defumado, tomate, catupiry, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4760
      },
      {
        "nome": "GRANDE",
        "preco": 6800
      }
    ],
    "ingredientes": [
      "Mussarela",
      "peito de peru defumado",
      "tomate",
      "catupiry",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_DOCES",
    "codigo": "59",
    "nome": "Romeu e Julieta",
    "descricao": "Mussarela, catupiry e goiabada",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 3150
      },
      {
        "nome": "GRANDE",
        "preco": 4500
      }
    ],
    "ingredientes": [
      "Mussarela",
      "catupiry",
      "goiabada"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "61",
    "nome": "Alichela",
    "descricao": "Cobertura de mussarela, tomate, escarola, aliche, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4690
      },
      {
        "nome": "GRANDE",
        "preco": 6700
      }
    ],
    "ingredientes": [
      "Cobertura de mussarela",
      "tomate",
      "escarola",
      "aliche",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "62",
    "nome": "Tomate Seco",
    "descricao": "Mussarela de búfala, tomate seco, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4760
      },
      {
        "nome": "GRANDE",
        "preco": 6800
      }
    ],
    "ingredientes": [
      "Mussarela de búfala",
      "tomate seco",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "63",
    "nome": "Filé Mignon Ao Creme",
    "descricao": "Mussarela, creme de milho, filé mignon, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 5810
      },
      {
        "nome": "GRANDE",
        "preco": 8300
      }
    ],
    "ingredientes": [
      "Mussarela",
      "creme de milho",
      "filé mignon",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "64",
    "nome": "Frango Com Cheddar",
    "descricao": "Mussarela, frango desfiado, queijo cheddar, tomate, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4690
      },
      {
        "nome": "GRANDE",
        "preco": 6700
      }
    ],
    "ingredientes": [
      "Mussarela",
      "frango desfiado",
      "queijo cheddar",
      "tomate",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "65",
    "nome": "Serrana",
    "descricao": "Mussarela, lombinho, creme de milho, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4620
      },
      {
        "nome": "GRANDE",
        "preco": 6600
      }
    ],
    "ingredientes": [
      "Mussarela",
      "lombinho",
      "creme de milho",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "66",
    "nome": "Carne Seca",
    "descricao": "Mussarela, carne seca, tomate, cebola, azeitona e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 5250
      },
      {
        "nome": "GRANDE",
        "preco": 7500
      }
    ],
    "ingredientes": [
      "Mussarela",
      "carne seca",
      "tomate",
      "cebola",
      "azeitona",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "67",
    "nome": "Abobrinha",
    "descricao": "Mussarela, abobrinha, pimentão, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4130
      },
      {
        "nome": "GRANDE",
        "preco": 5900
      }
    ],
    "ingredientes": [
      "Mussarela",
      "abobrinha",
      "pimentão",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "68",
    "nome": "Shimeji",
    "descricao": "Mussarela, shimeji, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4760
      },
      {
        "nome": "GRANDE",
        "preco": 6800
      }
    ],
    "ingredientes": [
      "Mussarela",
      "shimeji",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "69",
    "nome": "Mortadela",
    "descricao": "Mussarela, mortadela, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4060
      },
      {
        "nome": "GRANDE",
        "preco": 5800
      }
    ],
    "ingredientes": [
      "Mussarela",
      "mortadela",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "70",
    "nome": "Figo",
    "descricao": "Lombinho, mussarela, figo, geleia de figo, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4900
      },
      {
        "nome": "GRANDE",
        "preco": 7000
      }
    ],
    "ingredientes": [
      "Lombinho",
      "mussarela",
      "figo",
      "geleia de figo",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "71",
    "nome": "Tomate Cereja",
    "descricao": "Mussarela, tomate cereja, pesto de manjericão, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4340
      },
      {
        "nome": "GRANDE",
        "preco": 6200
      }
    ],
    "ingredientes": [
      "Mussarela",
      "tomate cereja",
      "pesto de manjericão",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "72",
    "nome": "Presunto Parma",
    "descricao": "Mussarela, queijo brie, presunto Parma, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 5670
      },
      {
        "nome": "GRANDE",
        "preco": 8100
      }
    ],
    "ingredientes": [
      "Mussarela",
      "queijo brie",
      "presunto Parma",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "PIZZAS_SALGADAS",
    "codigo": "73",
    "nome": "Linguiça Toscana",
    "descricao": "Mussarela, linguiça toscana, pepperoni, cebola, azeitonas e orégano",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 4900
      },
      {
        "nome": "GRANDE",
        "preco": 7000
      }
    ],
    "ingredientes": [
      "Mussarela",
      "linguiça toscana",
      "pepperoni",
      "cebola",
      "azeitonas",
      "orégano"
    ]
  },
  {
    "categoria": "CERVEJAS",
    "codigo": "090",
    "nome": "Original 600 ml",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1900
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "CERVEJAS",
    "codigo": "091",
    "nome": "Cerveja Long Neck",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "CERVEJAS",
    "codigo": "95",
    "nome": "Original Lata",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1000
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "CERVEJAS",
    "codigo": "100",
    "nome": "Heineken 600 ml",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2200
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "PIZZAS_DOCES",
    "codigo": "101",
    "nome": "Banana com chocolate",
    "descricao": "Mussarela, banana e chocolate",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 3360
      },
      {
        "nome": "GRANDE",
        "preco": 4800
      }
    ],
    "ingredientes": [
      "Mussarela",
      "banana",
      "chocolate"
    ]
  },
  {
    "categoria": "PIZZAS_DOCES",
    "codigo": "102",
    "nome": "Doce de leite",
    "descricao": "Mussarela, doce de leite, canela e castanha",
    "variantes": [
      {
        "nome": "BROTO",
        "preco": 3150
      },
      {
        "nome": "GRANDE",
        "preco": 4500
      }
    ],
    "ingredientes": [
      "Mussarela",
      "doce de leite",
      "canela",
      "castanha"
    ]
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "103",
    "nome": "Red Label",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2200
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "104",
    "nome": "Whisky Passport",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1600
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "BORDAS",
    "codigo": "106",
    "nome": "Chocolate",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "109",
    "nome": "Domeq",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "DRINKS",
    "codigo": "110",
    "nome": "Caipirinha",
    "descricao": "Vodka/Run/Steinhäger/Saquê",
    "variantes": [
      {
        "nome": "Vodka",
        "preco": 2500
      },
      {
        "nome": "Run",
        "preco": 2500
      },
      {
        "nome": "Steinhäger",
        "preco": 2500
      },
      {
        "nome": "Saquê",
        "preco": 2500
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "DRINKS",
    "codigo": "111",
    "nome": "Caipirinha (cachaça)",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2200
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "112",
    "nome": "Vodka Smirnoff",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "113",
    "nome": "Martini Bianco",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "114",
    "nome": "San Remy",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "116",
    "nome": "Run Bacardi",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "DRINKS",
    "codigo": "117",
    "nome": "Gin Tônica",
    "descricao": "Gin, tônica, limão, limão siciliano",
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 3000
      }
    ],
    "ingredientes": [
      "Gin",
      "tônica",
      "limão",
      "limão siciliano"
    ]
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "118",
    "nome": "Campari",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "119",
    "nome": "Jack Daniels",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2500
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "121",
    "nome": "Gin",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1900
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "CHOPP",
    "codigo": "122",
    "nome": "Chopp Tulipa 300 ml",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1200
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "CHOPP",
    "codigo": "132",
    "nome": "Chopp Caneca 400 ml",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "135",
    "nome": "Cointreau Licor",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1900
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "CHOPP",
    "codigo": "142",
    "nome": "Chopp Torre 2,5 l",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 6200
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "CHOPP",
    "codigo": "142",
    "nome": "Chopp Torre 3,5 l",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 7600
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "145",
    "nome": "Steinhaeger",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1700
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "BORDAS",
    "codigo": "170",
    "nome": "Cream Cheese",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1600
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "BORDAS",
    "codigo": "171",
    "nome": "Mussarela",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "SUCOS",
    "codigo": "190",
    "nome": "Suco Infantil",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1000
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "REFRIGERANTES",
    "codigo": "200",
    "nome": "Refrigerante Lata",
    "descricao": "Coca-cola/Guaraná/Fanta/Soda/Sprite/Zero",
    "variantes": [
      {
        "nome": "Coca-cola",
        "preco": 900
      },
      {
        "nome": "Guaraná",
        "preco": 900
      },
      {
        "nome": "Fanta",
        "preco": 900
      },
      {
        "nome": "Soda",
        "preco": 900
      },
      {
        "nome": "Sprite",
        "preco": 900
      },
      {
        "nome": "Zero",
        "preco": 900
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "REFRIGERANTES",
    "codigo": "201",
    "nome": "H2OH/Limoneto/Chá",
    "descricao": null,
    "variantes": [
      {
        "nome": "H2OH",
        "preco": 1050
      },
      {
        "nome": "Limoneto",
        "preco": 1050
      },
      {
        "nome": "Chá",
        "preco": 1050
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "REFRIGERANTES",
    "codigo": "207",
    "nome": "Citrus/Água Tônica Lata",
    "descricao": null,
    "variantes": [
      {
        "nome": "Citrus",
        "preco": 900
      },
      {
        "nome": "Água Tônica",
        "preco": 900
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "REFRIGERANTES",
    "codigo": "208",
    "nome": "Água com/sem gás",
    "descricao": null,
    "variantes": [
      {
        "nome": "Com gás",
        "preco": 600
      },
      {
        "nome": "Sem gás",
        "preco": 600
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "REFRIGERANTES",
    "codigo": "209",
    "nome": "Energético",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1800
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "APERITIVOS",
    "codigo": "250",
    "nome": "Seleta",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "SUCOS",
    "codigo": "300",
    "nome": "Suco Natural",
    "descricao": "Laranja/limão",
    "variantes": [
      {
        "nome": "Laranja",
        "preco": 1400
      },
      {
        "nome": "Limão",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "SUCOS",
    "codigo": "301",
    "nome": "Suco de frutas congeladas",
    "descricao": "Abacaxi/acerola/maracujá/caju/manga/uva/morango",
    "variantes": [
      {
        "nome": "Abacaxi",
        "preco": 1400
      },
      {
        "nome": "Acerola",
        "preco": 1400
      },
      {
        "nome": "Maracujá",
        "preco": 1400
      },
      {
        "nome": "Caju",
        "preco": 1400
      },
      {
        "nome": "Manga",
        "preco": 1400
      },
      {
        "nome": "Uva",
        "preco": 1400
      },
      {
        "nome": "Morango",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "SUCOS",
    "codigo": "304",
    "nome": "Suco misto",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "SUCOS",
    "codigo": "310",
    "nome": "Suco de uva integral",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1700
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "SUCOS",
    "codigo": "312",
    "nome": "Suco Jarra",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2200
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "SUCOS",
    "codigo": "313",
    "nome": "Suco Jarra Mista",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2500
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "PORCOES",
    "codigo": "401",
    "nome": "Salada",
    "descricao": "Rúcula, tomate, cebola, ervilha, palmito, milho",
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 3000
      }
    ],
    "ingredientes": [
      "Rúcula",
      "tomate",
      "cebola",
      "ervilha",
      "palmito",
      "milho"
    ]
  },
  {
    "categoria": "PORCOES",
    "codigo": "402",
    "nome": "Fritas",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2600
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "CERVEJAS",
    "codigo": "513",
    "nome": "Malzbier e Cerveja zero",
    "descricao": null,
    "variantes": [
      {
        "nome": "Malzbier",
        "preco": 1400
      },
      {
        "nome": "Cerveja zero",
        "preco": 1400
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "PORCOES",
    "codigo": "913",
    "nome": "Crostini",
    "descricao": "Massa de pizza, azeite, parmesão/alecrim",
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2000
      }
    ],
    "ingredientes": [
      "Massa de pizza",
      "azeite",
      "parmesão/alecrim"
    ]
  },
  {
    "categoria": "CHOPP",
    "codigo": "999",
    "nome": "Chopp Growler 1 litro",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2500
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "CAFE",
    "codigo": "1000",
    "nome": "Café expresso",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 600
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "DRINKS",
    "codigo": null,
    "nome": "Coquetel de frutas com ou sem álcool",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 3000
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "DRINKS",
    "codigo": null,
    "nome": "Margarita",
    "descricao": "Tequila, Contreau, sal e limão",
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2500
      }
    ],
    "ingredientes": [
      "Tequila",
      "Contreau",
      "sal",
      "limão"
    ]
  },
  {
    "categoria": "DRINKS",
    "codigo": null,
    "nome": "Mojito",
    "descricao": "Limão, Run, hortelã, gelo e água com gás",
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 3000
      }
    ],
    "ingredientes": [
      "Limão",
      "Run",
      "hortelã",
      "gelo",
      "água com gás"
    ]
  },
  {
    "categoria": "SOBREMESAS",
    "codigo": null,
    "nome": "Petit Gateau",
    "descricao": "Bolinho de chocolate com sorvete",
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2500
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "SERVICOS",
    "codigo": null,
    "nome": "Rolha",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2500
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "DRINKS",
    "codigo": null,
    "nome": "Sex On The Beach",
    "descricao": "Vodka, licor, pêssego, suco de laranja",
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2800
      }
    ],
    "ingredientes": [
      "Vodka",
      "licor",
      "pêssego",
      "suco de laranja"
    ]
  },
  {
    "categoria": "DRINKS",
    "codigo": null,
    "nome": "Vinho Tinto Seco/Suave (Jarra)",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 2000
      }
    ],
    "ingredientes": []
  },
  {
    "categoria": "DRINKS",
    "codigo": null,
    "nome": "Vinho Tinto Seco/Suave (Taça)",
    "descricao": null,
    "variantes": [
      {
        "nome": "UNICO",
        "preco": 1000
      }
    ],
    "ingredientes": []
  }
];

async function main() {
  // Executar uma vez por vez. Nao apaga produtos nem pedidos existentes.
  for (const item of cardapio) {
    if (item.categoria === "BORDAS") {
      const primeiraVariante = item.variantes[0];
      if (!primeiraVariante) throw new Error(`A borda "${item.nome}" precisa de um preço no cardápio.`);
      const dados = { codigo: item.codigo, preco: primeiraVariante.preco };
      await prisma.borda.upsert({
        where: { nome: item.nome },
        update: dados,
        create: { nome: item.nome, ...dados },
      });
      continue;
    }

    const categoria = await prisma.categoria.upsert({
      where: { nome: item.categoria },
      update: {},
      create: { nome: item.categoria },
    });

    await prisma.$transaction(async (tx) => {
      // Codigo nao e unico no cardapio (ex.: torres de chopp 142).
      const anterior = await tx.produto.findFirst({
        where: { categoriaId: categoria.id, codigo: item.codigo, nome: item.nome },
      });
      const dados = {
        nome: item.nome,
        codigo: item.codigo,
        descricao: item.descricao,
        ingredientes: item.ingredientes,
        categoriaId: categoria.id,
      };
      const produto = anterior
        ? await tx.produto.update({ where: { id: anterior.id }, data: dados })
        : await tx.produto.create({ data: dados });

      for (const variante of item.variantes) {
        const existente = await tx.variante.findFirst({
          where: { produtoId: produto.id, nome: variante.nome },
        });
        if (existente) {
          await tx.variante.update({
            where: { id: existente.id }, data: { preco: variante.preco },
          });
        } else {
          await tx.variante.create({ data: { ...variante, produtoId: produto.id } });
        }
      }
    });
  }

  const rodizio = {
    precoAdulto: 4990,
    precoCrianca: 2495,
    idadeMinima: 6,
    idadeMaxima: 9,
    taxaDesperdicio: 5000,
    dias: ["TERCA", "QUARTA", "QUINTA", "SEXTA", "SABADO", "DOMINGO"],
    horarioInicio: "18:00",
    horarioFim: "22:00",
    saboresSalgados: ["Calabresa", "Abobrinha", "Portuguesa", "Frango com Catupiry", "Mussarela", "Mussarunto", "Milho Verde", "Alho e Óleo", "Portalho", "Mussalone", "Mortadela", "Marguerita", "Atum", "Escarola", "Palmito", "Brócolis"],
    saboresDoces: ["Banana", "Doce de leite", "Romeu e Julieta", "Chocolate"],
  };
  const anterior = await prisma.rodizio.findFirst({ orderBy: { id: "asc" } });
  if (!anterior) {
    await prisma.rodizio.create({ data: rodizio });
  } else {
    console.log("Configuração de rodízio existente preservada.");
  }
  console.log("Cardápio FastPizza cadastrado com sucesso!");
  console.log(`${cardapio.filter(p => p.categoria !== "BORDAS").length} produtos e ${cardapio.filter(p => p.categoria === "BORDAS").length} bordas processados.`);
}


main()
  .catch((erro) => {
    console.error("Erro ao cadastrar o cardápio:", erro);
    process.exitCode = 1;
  })
  .finally(async () => { await prisma.$disconnect(); });
