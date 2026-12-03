/**
 * Grupos de adicionais/complementos. Cada produto define min/max por grupo em `addOns`.
 *
 * Gerado por scripts/import-anota.mjs a partir do cardápio público:
 * https://pedido.anota.ai/loja/temakeriacom-hortolandia
 * Capturado em: 2026-10-21T01:48:40.669Z (última atualização na origem: 2026-10-12T00:16:45.104Z)
 *
 * Pode ser editado à mão. Preços em CENTAVOS (ex.: 4490 = R$ 44,90).
 * Se rodar o importador de novo, este arquivo será sobrescrito.
 */
import type { AddOnGroup } from '../types';

export const addOnGroups: AddOnGroup[] = [
  {
    "id": "sabor-71ae",
    "name": "Sabor",
    "options": [
      {
        "id": "queijo-uni",
        "name": "Queijo uni",
        "priceInCents": 60,
        "available": true,
        "maxQuantity": 30
      },
      {
        "id": "banana-chocolate-uni",
        "name": "Banana chocolate uni",
        "priceInCents": 150,
        "available": true,
        "maxQuantity": 30
      }
    ]
  },
  {
    "id": "sabor-do-temaki-71ad",
    "name": "Sabor Do Temaki",
    "options": [
      {
        "id": "salmao-completo",
        "name": "Salmão completo",
        "description": "Salmão cru com crean cheese e cebolinha",
        "priceInCents": 1290,
        "available": true,
        "maxQuantity": 20
      },
      {
        "id": "temaki-grelhado",
        "name": "Temaki grelhado",
        "description": "Mini temaki com salmão grelhado crean cheese e cebolinha",
        "priceInCents": 1290,
        "available": true,
        "maxQuantity": 20
      },
      {
        "id": "temaki-california",
        "name": "Temaki california",
        "description": "Mini temaki com kani, manga e pepíno",
        "priceInCents": 1290,
        "available": true,
        "maxQuantity": 20
      },
      {
        "id": "temaki-skin",
        "name": "Temaki skin",
        "description": "Mini temaki com skin crean cheese e cebolinha",
        "priceInCents": 990,
        "available": true,
        "maxQuantity": 20
      },
      {
        "id": "temaki-sil",
        "name": "Temaki sil",
        "description": "Mini temaki de salmão empanado com molho especial do chefe",
        "priceInCents": 1290,
        "available": true,
        "maxQuantity": 20
      },
      {
        "id": "temaki-hot",
        "name": "Temaki hot",
        "description": "Mini temaki de hot holl",
        "priceInCents": 1290,
        "available": true,
        "maxQuantity": 20
      }
    ]
  },
  {
    "id": "sabores-do-uramaki-71af",
    "name": "Sabores do Uramaki",
    "options": [
      {
        "id": "uramaki-de-salmao-cru",
        "name": "Uramaki de salmão cru",
        "description": "Enrolado de arroz com salmão e creme chesse",
        "priceInCents": 200,
        "available": true,
        "maxQuantity": 50
      },
      {
        "id": "uramaki-de-salmao-grelhado",
        "name": "Uramaki de salmão grelhado",
        "description": "Enrolado de salmão grelhado e crean cheese",
        "priceInCents": 200,
        "available": true,
        "maxQuantity": 50
      },
      {
        "id": "uramaki-especial",
        "name": "Uramaki especial",
        "description": "Enrolado de arroz com salmão grelhado e raspas de batata doce",
        "priceInCents": 200,
        "available": true,
        "maxQuantity": 50
      },
      {
        "id": "uramaki-california",
        "name": "Uramaki california",
        "description": "Enrolado de arroz com manga, pepino e kani",
        "priceInCents": 200,
        "available": true,
        "maxQuantity": 50
      },
      {
        "id": "uramaki-com-banana",
        "name": "Uramaki com banana",
        "description": "Enrolado de arroz com banana",
        "priceInCents": 200,
        "available": true,
        "maxQuantity": 50
      },
      {
        "id": "uramaki-com-goiabada",
        "name": "Uramaki com goiabada",
        "priceInCents": 200,
        "available": true,
        "maxQuantity": 50
      },
      {
        "id": "uramaki-com-morango",
        "name": "Uramaki com morango",
        "description": "Enrolado de arroz com morango e crean cheese",
        "priceInCents": 200,
        "available": true,
        "maxQuantity": 50
      },
      {
        "id": "uramaki-maionese",
        "name": "Uramaki maionese",
        "description": "Enrolado de arroz com salmão grelhado e maionese em cima",
        "priceInCents": 200,
        "available": true,
        "maxQuantity": 50
      },
      {
        "id": "uramaki-skin",
        "name": "Uramaki skin",
        "description": "Enrolado de arroz com skin e crean cheese",
        "priceInCents": 200,
        "available": true,
        "maxQuantity": 50
      }
    ]
  },
  {
    "id": "para-viagens-71ba",
    "name": "Para viagem",
    "options": [
      {
        "id": "9-gergelim",
        "name": "9. Gergelim",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "8-tonkatsu",
        "name": "8. Tonkatsu",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "7-wasabi",
        "name": "7. Wasabi",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "6-tare",
        "name": "6. Taré",
        "description": "Molho doce",
        "priceInCents": 400,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "5-gari",
        "name": "5. Gari",
        "description": "Gengibre",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "seja-consciente-precisa-de-shoyu-7187",
    "name": "Seja consciente, precisa de shoyu??",
    "options": [
      {
        "id": "colocar-shoyu",
        "name": "Colocar Shoyu",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "nao-colocar-shoyu",
        "name": "Não colocar shoyu",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "para-viagem-719c",
    "name": "Para viagem",
    "options": [
      {
        "id": "tare",
        "name": "Tarê",
        "description": "Molho doce",
        "priceInCents": 400,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "wassabi",
        "name": "Wassabi",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "clipe-para-hashi",
        "name": "Clipe para hashi",
        "description": "Adaptador de hashi",
        "priceInCents": 100,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "hashi",
        "name": "Hashi",
        "priceInCents": 100,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "shoyu",
        "name": "Shoyu",
        "description": "Sachet de shoyu",
        "priceInCents": 100,
        "available": true,
        "maxQuantity": 10
      }
    ]
  },
  {
    "id": "tem-bebida-em-casa-718a",
    "name": "Tem bebida em casa?",
    "options": [
      {
        "id": "coca-cola-lata",
        "name": "Coca Cola lata",
        "priceInCents": 600,
        "available": true,
        "maxQuantity": 5
      },
      {
        "id": "coca-cola-2lt",
        "name": "Coca cola 2lt",
        "priceInCents": 1200,
        "available": true,
        "maxQuantity": 5
      },
      {
        "id": "guarana-lata",
        "name": "Guaraná lata",
        "priceInCents": 600,
        "available": true,
        "maxQuantity": 5
      },
      {
        "id": "guarana-2lt",
        "name": "Guarana 2lt",
        "priceInCents": 1200,
        "available": true,
        "maxQuantity": 5
      },
      {
        "id": "agua-mineral-sem-gas",
        "name": "Água mineral sem gás",
        "priceInCents": 450,
        "available": true,
        "maxQuantity": 5
      }
    ]
  },
  {
    "id": "acompanhamentos-71bb",
    "name": "Acompanhamentos",
    "options": [
      {
        "id": "missoshiro",
        "name": "Missoshiro",
        "priceInCents": 750,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "gohan",
        "name": "Gohan",
        "priceInCents": 750,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "tare-7188",
    "name": "Tare",
    "options": [
      {
        "id": "wassabi",
        "name": "Wassabi",
        "description": "Pasta verde",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "tare",
        "name": "Tare",
        "description": "Molho doce",
        "priceInCents": 400,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "gari",
        "name": "Gari",
        "description": "Gengibre",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "clipe-de-hashi",
        "name": "Clipe de hashi",
        "description": "Adaptador de hashi",
        "priceInCents": 100,
        "available": true,
        "maxQuantity": 10
      }
    ]
  },
  {
    "id": "gostaria-de-acrescentar-em-seu-pedido-7189",
    "name": "Gostaria de acrescentar em seu pedido?",
    "options": [
      {
        "id": "4-rolinhos-de-queijo",
        "name": "4 rolinhos de queijo",
        "description": "Uma porção de 4 rolinhos de queijo",
        "priceInCents": 590,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "wassabi",
        "name": "Wassabi",
        "description": "Pasta verde",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "tare",
        "name": "Tare",
        "priceInCents": 400,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "gari",
        "name": "Gari",
        "description": "Gengibre",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "clipe-de-hashi",
        "name": "Clipe de hashi",
        "description": "Adaptador para hashi",
        "priceInCents": 100,
        "available": true,
        "maxQuantity": 10
      }
    ]
  },
  {
    "id": "escolha-sua-massa-718f",
    "name": "Escolha sua massa",
    "options": [
      {
        "id": "espaguete",
        "name": "Espaguete",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "talharim",
        "name": "Talharim",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "capeletti-de-carne",
        "name": "Capeletti de Carne",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "capeletti-de-frango",
        "name": "Capeletti de Frango",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "capeletti-4-queijos",
        "name": "Capeletti 4 queijos",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "qual-o-preparo-da-sua-massa-7190",
    "name": "Qual o preparo da sua massa?",
    "options": [
      {
        "id": "margarina",
        "name": "Margarina",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 2
      },
      {
        "id": "azeite",
        "name": "Azeite",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 2
      }
    ]
  },
  {
    "id": "adiciono-estes-itens-7191",
    "name": "Adiciono estes itens?",
    "options": [
      {
        "id": "alho",
        "name": "Alho",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 2
      },
      {
        "id": "cebola",
        "name": "Cebola",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 2
      }
    ]
  },
  {
    "id": "qual-a-sua-proteina-7192",
    "name": "Qual a sua proteina?",
    "options": [
      {
        "id": "frango",
        "name": "Frango",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 3
      },
      {
        "id": "bacon",
        "name": "Bacon",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 3
      },
      {
        "id": "calabresa",
        "name": "Calabresa",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 3
      }
    ]
  },
  {
    "id": "escolha-os-acompanhamentos-da-sua-massa-7193",
    "name": "Escolha os acompanhamentos da sua massa",
    "options": [
      {
        "id": "tomate",
        "name": "Tomate",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 4
      },
      {
        "id": "salsinha",
        "name": "Salsinha",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 4
      },
      {
        "id": "manjericao",
        "name": "Manjericão",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 4
      },
      {
        "id": "milho",
        "name": "Milho",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 4
      },
      {
        "id": "ervilha",
        "name": "Ervilha",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 4
      },
      {
        "id": "presunto",
        "name": "Presunto",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 4
      },
      {
        "id": "palmito",
        "name": "Palmito",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 4
      },
      {
        "id": "shimeji",
        "name": "Shimeji",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 4
      }
    ]
  },
  {
    "id": "escolha-o-seu-molho-7194",
    "name": "Escolha o seu molho",
    "options": [
      {
        "id": "molho-vermelho",
        "name": "Molho Vermelho",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "molho-branco",
        "name": "Molho Branco",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "escolha-a-sua-massa-7196",
    "name": "Escolha a sua Massa",
    "options": [
      {
        "id": "espaguete",
        "name": "Espaguete",
        "priceInCents": 2990,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "talharim",
        "name": "Talharim",
        "priceInCents": 2990,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "capeletti-de-carne",
        "name": "Capeletti de Carne",
        "priceInCents": 2990,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "capeletti-de-frango",
        "name": "Capeletti de Frango",
        "priceInCents": 2990,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "capeletti-4-queijos",
        "name": "Capeletti 4 queijos",
        "priceInCents": 2990,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "deseja-adicionar-estes-itens-7197",
    "name": "Deseja adicionar estes itens?",
    "options": [
      {
        "id": "alho",
        "name": "Alho",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 2
      },
      {
        "id": "cebola",
        "name": "Cebola",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 2
      }
    ]
  },
  {
    "id": "escolha-a-sua-proteina-7198",
    "name": "Escolha a sua proteina",
    "options": [
      {
        "id": "frango",
        "name": "Frango",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 3
      },
      {
        "id": "calabresa",
        "name": "Calabresa",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 3
      }
    ]
  },
  {
    "id": "acrescente-seu-pedido-por-apenas-r-4-99-719a",
    "name": "Acrescente seu pedido por apenas +R$4,99",
    "options": [
      {
        "id": "nao-obrigado",
        "name": "Não, obrigado!",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "tem-bebida-em-casa-719b",
    "name": "Tem bebida em casa?",
    "options": [
      {
        "id": "coca-cola-2lt",
        "name": "Coca cola 2lt",
        "priceInCents": 1200,
        "available": true,
        "maxQuantity": 5
      },
      {
        "id": "guarana-lata",
        "name": "Guaraná lata",
        "priceInCents": 600,
        "available": true,
        "maxQuantity": 5
      },
      {
        "id": "guarana-2lt",
        "name": "Guarana 2lt",
        "priceInCents": 1200,
        "available": true,
        "maxQuantity": 5
      },
      {
        "id": "agua-mineral-sem-gas",
        "name": "Água mineral sem gás",
        "priceInCents": 450,
        "available": true,
        "maxQuantity": 5
      }
    ]
  },
  {
    "id": "escolha-sua-bebida-719d",
    "name": "Escolha sua bebida",
    "options": [
      {
        "id": "coca-cola-original-350ml",
        "name": "Coca-Cola Original 350ml",
        "description": "Lata 350ml",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "suco-de-laranja-pure-300ml",
        "name": "Suco de Laranja Pure 300ml",
        "description": "Embalagem 300ml",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "para-viagem-719f",
    "name": "Para viagem",
    "options": [
      {
        "id": "tare",
        "name": "Tarê",
        "description": "Molho doce",
        "priceInCents": 400,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "wassabi",
        "name": "Wassabi",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "clipe-para-hashi",
        "name": "Clipe para hashi",
        "description": "Adaptador de hashi",
        "priceInCents": 100,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "gari",
        "name": "Gari",
        "description": "Gengibre",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "hashi",
        "name": "Hashi",
        "priceInCents": 100,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "shoyu",
        "name": "Shoyu",
        "description": "Sachet de shoyu",
        "priceInCents": 100,
        "available": true,
        "maxQuantity": 10
      }
    ]
  },
  {
    "id": "sobremesa-71a1",
    "name": "Sobremesa",
    "options": [
      {
        "id": "rolinho-doce",
        "name": "Rolinho Doce",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "acrescente-seu-pedido-por-r-4-99-71a2",
    "name": "Acrescente seu pedido por +R$4,99",
    "options": [
      {
        "id": "nao-obrigado",
        "name": "Não, obrigado!",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "gostaria-de-acrescentar-em-seu-pedido-71a4",
    "name": "Gostaria de acrescentar em seu pedido?",
    "options": [
      {
        "id": "4-rolinhos-de-queijo",
        "name": "4 rolinhos de queijo",
        "description": "Uma porção de 4 rolinhos de queijo",
        "priceInCents": 590,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "wassabi",
        "name": "Wassabi",
        "description": "Pasta verde",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "tare",
        "name": "Tare",
        "priceInCents": 400,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "clipe-de-hashi",
        "name": "Clipe de hashi",
        "description": "Adaptador para hashi",
        "priceInCents": 100,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "molho-shoyu",
        "name": "Molho Shoyu",
        "description": "Unidade 1un",
        "priceInCents": 100,
        "available": true,
        "maxQuantity": 10
      }
    ]
  },
  {
    "id": "para-viagens-71a8",
    "name": "Para viagem",
    "options": [
      {
        "id": "8-tonkatsu",
        "name": "8. Tonkatsu",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "6-tare",
        "name": "6. Taré",
        "description": "Molho doce",
        "priceInCents": 400,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "9-gergelim",
        "name": "9. Gergelim",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "5-gari",
        "name": "5. Gari",
        "description": "Gengibre",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      }
    ]
  },
  {
    "id": "acompanhamentos-71ab",
    "name": "Acompanhamentos",
    "options": [
      {
        "id": "gohan",
        "name": "Gohan",
        "priceInCents": 750,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "para-viagens-71b4",
    "name": "Para viagem",
    "options": [
      {
        "id": "9-gergelim",
        "name": "9. Gergelim",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "8-tonkatsu",
        "name": "8. Tonkatsu",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "6-tare",
        "name": "6. Taré",
        "description": "Molho doce",
        "priceInCents": 400,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "5-gari",
        "name": "5. Gari",
        "description": "Gengibre",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "10-sem-arroz",
        "name": "10. Sem arroz",
        "description": "Temaki totalmente com recheio sem arroz",
        "priceInCents": 800,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "sem-arroz-com-dobro-de-recheio-71b5",
    "name": "Sem arroz com dobro de recheio",
    "options": [
      {
        "id": "sem-arroz",
        "name": "Sem arroz",
        "description": "Temaki totalmente com recheio sem arroz",
        "priceInCents": 1000,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "para-viagens-71b6",
    "name": "Para viagem",
    "options": [
      {
        "id": "sem-arroz",
        "name": "Sem arroz",
        "description": "Temaki totalmente com recheio sem arroz",
        "priceInCents": 800,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "5-gari",
        "name": "5. Gari",
        "description": "Gengibre",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "6-tare",
        "name": "6. Taré",
        "description": "Molho doce",
        "priceInCents": 400,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "9-gergelim",
        "name": "9. Gergelim",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "8-tonkatsu",
        "name": "8. Tonkatsu",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "gostaria-de-acrescentar-em-seu-pedido-71b8",
    "name": "Gostaria de acrescentar em seu pedido?",
    "options": [
      {
        "id": "4-rolinhos-de-queijo",
        "name": "4 rolinhos de queijo",
        "description": "Uma porção de 4 rolinhos de queijo",
        "priceInCents": 590,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "wassabi",
        "name": "Wassabi",
        "description": "Pasta verde",
        "priceInCents": 300,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "tare",
        "name": "Tare",
        "priceInCents": 400,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "clipe-de-hashi",
        "name": "Clipe de hashi",
        "description": "Adaptador para hashi",
        "priceInCents": 100,
        "available": true,
        "maxQuantity": 10
      }
    ]
  },
  {
    "id": "escolha-a-cerveja-71c3",
    "name": "Escolha a cerveja",
    "options": [
      {
        "id": "heineken",
        "name": "Heineken",
        "priceInCents": 140,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "stella-artois",
        "name": "Stella Artois",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "refrigerante-71c4",
    "name": "Refrigerante",
    "options": [
      {
        "id": "coca-cola-lata",
        "name": "Coca Cola lata",
        "priceInCents": 600,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "coca-cola-zero-lata",
        "name": "Coca Cola zero lata",
        "priceInCents": 850,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "guarana-lata",
        "name": "Guaraná lata",
        "priceInCents": 600,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "fanta-laranja-lata",
        "name": "Fanta laranja lata",
        "priceInCents": 850,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "tonica-lata",
        "name": "Tônica lata",
        "priceInCents": 850,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "guarana-zero-lata",
        "name": "Guaraná zero lata",
        "priceInCents": 850,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "soda-lata",
        "name": "Soda lata",
        "priceInCents": 850,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "fanta-uva-lata",
        "name": "Fanta uva lata",
        "priceInCents": 850,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "schweppes-lata",
        "name": "Schweppes lata",
        "priceInCents": 850,
        "available": true,
        "maxQuantity": 10
      },
      {
        "id": "guarana-2lt",
        "name": "Guarana 2lt",
        "priceInCents": 1200,
        "available": true,
        "maxQuantity": 10
      }
    ]
  },
  {
    "id": "sucos-naturais-71c5",
    "name": "Sucos naturais",
    "options": [
      {
        "id": "acai",
        "name": "Açai",
        "description": "Açai com laranja",
        "priceInCents": 240,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "limao",
        "name": "Limão",
        "priceInCents": 0,
        "available": true,
        "maxQuantity": 1
      },
      {
        "id": "limonada-suica",
        "name": "Limonada suíça",
        "priceInCents": 200,
        "available": true,
        "maxQuantity": 1
      }
    ]
  },
  {
    "id": "agua-mineral-71c6",
    "name": "Água Mineral",
    "options": [
      {
        "id": "agua-mineral-sem-gas",
        "name": "Água mineral sem gás",
        "priceInCents": 850,
        "available": true,
        "maxQuantity": 3
      },
      {
        "id": "agua-mineral-com-gas",
        "name": "Água mineral com gás",
        "priceInCents": 850,
        "available": true,
        "maxQuantity": 3
      }
    ]
  }
];
