import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type ProductSeed = {
  name: string;
  description: string;
  price: string;
  quantity: number;
  imageUrl: string | null;
};

const catalog: Record<string, ProductSeed[]> = {
  Periféricos: [
    {
      name: 'Teclado Mecânico Redragon Kumara',
      description: 'Teclado mecânico com switches brown e iluminação RGB.',
      price: '249.90',
      quantity: 18,
      imageUrl: null,
    },
    {
      name: 'Mouse Logitech MX Master 3S',
      description: 'Mouse sem fio ergonômico com sensor de 8000 DPI.',
      price: '549.00',
      quantity: 12,
      imageUrl: null,
    },
    {
      name: 'Headset HyperX Cloud II',
      description: 'Headset gamer com som surround 7.1 e microfone removível.',
      price: '399.90',
      quantity: 9,
      imageUrl: null,
    },
    {
      name: 'Webcam Logitech C920x',
      description: 'Webcam Full HD com microfone estéreo e correção de luz.',
      price: '329.00',
      quantity: 15,
      imageUrl: null,
    },
    {
      name: 'Mousepad Gamer XL',
      description: 'Mousepad amplo com base antiderrapante e superfície lisa.',
      price: '89.90',
      quantity: 40,
      imageUrl: null,
    },
    {
      name: 'Teclado Membranoso Logitech K120',
      description: 'Teclado USB resistente a respingos, silencioso e compacto.',
      price: '99.90',
      quantity: 35,
      imageUrl: null,
    },
    {
      name: 'Headphone Bluetooth JBL Tune 520BT',
      description: 'Fone Bluetooth com até 57 horas de bateria.',
      price: '279.00',
      quantity: 20,
      imageUrl: null,
    },
    {
      name: 'Controle Microsoft Xbox',
      description: 'Controle sem fio compatível com PC e Xbox.',
      price: '329.90',
      quantity: 7,
      imageUrl: null,
    },
    {
      name: 'Hub USB 3.0 4 Portas',
      description: 'Hub USB com 4 portas de alta velocidade e alimentação externa.',
      price: '119.00',
      quantity: 25,
      imageUrl: null,
    },
    {
      name: 'Cadeira Gamer Reclinável',
      description: 'Cadeira ergonômica com encosto reclinável e apoio lombar.',
      price: '1299.00',
      quantity: 4,
      imageUrl: null,
    },
  ],
  Hardware: [
    {
      name: 'Processador Intel Core i5-14400F',
      description: 'CPU de 10 núcleos e 16 threads para jogos e produtividade.',
      price: '1199.00',
      quantity: 8,
      imageUrl: null,
    },
    {
      name: 'Processador AMD Ryzen 5 7600',
      description: 'CPU AM5 de 6 núcleos e 12 threads com gráficos integrados.',
      price: '1299.00',
      quantity: 6,
      imageUrl: null,
    },
    {
      name: 'Placa de Vídeo RTX 4060 8GB',
      description: 'GPU com 8 GB GDDR6 e suporte a ray tracing.',
      price: '2199.00',
      quantity: 5,
      imageUrl: null,
    },
    {
      name: 'Placa de Vídeo RX 7600 8GB',
      description: 'GPU AMD com 8 GB GDDR6 e alta eficiência energética.',
      price: '1899.00',
      quantity: 7,
      imageUrl: null,
    },
    {
      name: 'Memória RAM DDR4 16GB 3200MHz',
      description: 'Módulo de memória DDR4 com 16 GB e clock de 3200 MHz.',
      price: '249.00',
      quantity: 22,
      imageUrl: null,
    },
    {
      name: 'Memória RAM DDR5 32GB 6000MHz',
      description: 'Kit dual channel DDR5 de 32 GB e 6000 MHz.',
      price: '749.00',
      quantity: 10,
      imageUrl: null,
    },
    {
      name: 'Placa-Mãe B550M WiFi',
      description: 'Placa-mãe micro ATX com soquete AM4 e Wi-Fi integrado.',
      price: '699.00',
      quantity: 9,
      imageUrl: null,
    },
    {
      name: 'Fonte Corsair 650W 80 Plus Bronze',
      description: 'Fonte de 650 W com certificação 80 Plus Bronze.',
      price: '449.00',
      quantity: 14,
      imageUrl: null,
    },
    {
      name: 'Cooler CPU Air Tower',
      description: 'Cooler de ar com torre dupla e ventoinha de 120 mm.',
      price: '189.90',
      quantity: 30,
      imageUrl: null,
    },
    {
      name: 'Gabinete Mid Tower com Vidro',
      description: 'Gabinete ATX com painel lateral em vidro e airflow frontal.',
      price: '349.00',
      quantity: 11,
      imageUrl: null,
    },
  ],
  Armazenamento: [
    {
      name: 'SSD NVMe Kingston NV2 500GB',
      description: 'SSD NVMe PCIe 4.0 de 500 GB para upgrades rápidos.',
      price: '249.00',
      quantity: 30,
      imageUrl: null,
    },
    {
      name: 'SSD NVMe Samsung 980 1TB',
      description: 'SSD NVMe de 1 TB com alta velocidade de leitura e gravação.',
      price: '549.00',
      quantity: 18,
      imageUrl: null,
    },
    {
      name: 'SSD SATA Crucial MX500 1TB',
      description: 'SSD SATA de 1 TB com tecnologia 3D NAND.',
      price: '429.00',
      quantity: 16,
      imageUrl: null,
    },
    {
      name: 'SSD NVMe WD Black 2TB',
      description: 'SSD NVMe de 2 TB para bibliotecas de jogos e vídeo.',
      price: '1199.00',
      quantity: 6,
      imageUrl: null,
    },
    {
      name: 'HD Seagate BarraCuda 1TB',
      description: 'HD de 1 TB e 7200 rpm para armazenamento geral.',
      price: '299.00',
      quantity: 20,
      imageUrl: null,
    },
    {
      name: 'HD WD Blue 2TB',
      description: 'HD de 2 TB com cache de 256 MB e 5400 rpm.',
      price: '429.00',
      quantity: 12,
      imageUrl: null,
    },
    {
      name: 'Pendrive Sandisk 64GB USB 3.0',
      description: 'Pendrive de 64 GB com leitura rápida e corpo compacto.',
      price: '79.90',
      quantity: 45,
      imageUrl: null,
    },
    {
      name: 'Cartão microSD 128GB Classe 10',
      description: 'Cartão microSD de 128 GB para câmeras e celulares.',
      price: '99.00',
      quantity: 38,
      imageUrl: null,
    },
    {
      name: 'SSD Externo Portátil 1TB',
      description: 'SSD externo USB-C de 1 TB para backups em movimento.',
      price: '599.00',
      quantity: 8,
      imageUrl: null,
    },
    {
      name: 'NAS 2 Bays 4TB',
      description: 'Armazenamento em rede com duas baias e discos de 4 TB.',
      price: '1899.00',
      quantity: 3,
      imageUrl: null,
    },
  ],
  Redes: [
    {
      name: 'Roteador Wi-Fi 6 Dual Band',
      description: 'Roteador Wi-Fi 6 com duas bandas e portas Gigabit.',
      price: '499.00',
      quantity: 14,
      imageUrl: null,
    },
    {
      name: 'Switch 8 Portas Gigabit',
      description: 'Switch não gerenciável com 8 portas 10/100/1000.',
      price: '199.00',
      quantity: 22,
      imageUrl: null,
    },
    {
      name: 'Adaptador Wi-Fi USB AC1200',
      description: 'Adaptador USB wireless dual band com antena externa.',
      price: '139.00',
      quantity: 28,
      imageUrl: null,
    },
    {
      name: 'Cabo Ethernet Cat6 5m',
      description: 'Cabo de rede Cat6 de 5 metros com conectores RJ45.',
      price: '39.90',
      quantity: 60,
      imageUrl: null,
    },
    {
      name: 'Repetidor Wi-Fi AC750',
      description: 'Repetidor de sinal com duas bandas e modo access point.',
      price: '189.00',
      quantity: 17,
      imageUrl: null,
    },
    {
      name: 'Modem Roteador 4G',
      description: 'Roteador com chip 4G para internet móvel compartilhada.',
      price: '749.00',
      quantity: 6,
      imageUrl: null,
    },
    {
      name: 'Placa de Rede PCI-E Gigabit',
      description: 'Placa de rede PCI-Express com porta Gigabit Ethernet.',
      price: '89.00',
      quantity: 19,
      imageUrl: null,
    },
    {
      name: 'Access Point Wi-Fi 6 PoE',
      description: 'Access Point corporativo com Wi-Fi 6 e alimentação PoE.',
      price: '899.00',
      quantity: 5,
      imageUrl: null,
    },
    {
      name: 'Cabo HDMI 2.1 2m',
      description: 'Cabo HDMI 2.1 com suporte a 4K e 120 Hz.',
      price: '89.90',
      quantity: 33,
      imageUrl: null,
    },
    {
      name: 'Conversor USB-C para Ethernet',
      description: 'Adaptador USB-C com porta RJ45 Gigabit.',
      price: '119.00',
      quantity: 24,
      imageUrl: null,
    },
  ],
  Monitores: [
    {
      name: 'Monitor LG UltraWide 29 polegadas',
      description: 'Monitor ultra-wide de 29 polegadas com resolução 2560x1080.',
      price: '1899.00',
      quantity: 5,
      imageUrl: null,
    },
    {
      name: 'Monitor Samsung Odyssey G5 27 polegadas',
      description: 'Monitor gamer curvo de 27 polegadas com 165 Hz.',
      price: '1699.00',
      quantity: 7,
      imageUrl: null,
    },
    {
      name: 'Monitor Dell 24 polegadas Full HD IPS',
      description: 'Monitor de 24 polegadas IPS com resolução Full HD.',
      price: '899.00',
      quantity: 13,
      imageUrl: null,
    },
    {
      name: 'Monitor AOC 27 polegadas 144Hz',
      description: 'Monitor gamer de 27 polegadas com 144 Hz e 1 ms.',
      price: '1199.00',
      quantity: 9,
      imageUrl: null,
    },
    {
      name: 'Monitor Lenovo 22 polegadas HD',
      description: 'Monitor compacto de 22 polegadas para escritório e estudo.',
      price: '649.00',
      quantity: 18,
      imageUrl: null,
    },
    {
      name: 'Monitor ASUS 32 polegadas 4K',
      description: 'Monitor de 32 polegadas com resolução 4K UHD e HDR.',
      price: '2499.00',
      quantity: 4,
      imageUrl: null,
    },
    {
      name: 'Monitor Portátil 15,6 polegadas USB-C',
      description: 'Monitor portátil Full HD alimentado por USB-C.',
      price: '1299.00',
      quantity: 6,
      imageUrl: null,
    },
    {
      name: 'Suporte para Monitor Duplo',
      description: 'Suporte articulado para dois monitores com braço duplo.',
      price: '349.00',
      quantity: 15,
      imageUrl: null,
    },
    {
      name: 'Monitor Philips 27 polegadas IPS 75Hz',
      description: 'Monitor IPS de 27 polegadas com 75 Hz e baixo consumo.',
      price: '999.00',
      quantity: 11,
      imageUrl: null,
    },
    {
      name: 'Monitor Gamer 24 polegadas 165Hz',
      description: 'Monitor de 24 polegadas com 165 Hz, 1 ms e FreeSync.',
      price: '1099.00',
      quantity: 8,
      imageUrl: null,
    },
  ],
};

function imageUrlFor(name: string): string {
  return `https://placehold.co/600x400/1e40af/ffffff/png?text=${encodeURIComponent(name)}`;
}

async function main(): Promise<void> {
  let categories = 0;
  let products = 0;

  for (const [name, items] of Object.entries(catalog)) {
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    categories += 1;

    const existing = await prisma.product.findMany({
      where: { categoryId: category.id },
      select: { name: true },
    });
    const knownNames = new Set(existing.map((product) => product.name));
    const missing = items.filter((item) => !knownNames.has(item.name));

    if (missing.length > 0) {
      await prisma.product.createMany({
        data: missing.map((item) => ({
          ...item,
          imageUrl: item.imageUrl ?? imageUrlFor(item.name),
          categoryId: category.id,
        })),
      });
      products += missing.length;
    }
  }

  const withoutImage = await prisma.product.findMany({
    where: { imageUrl: null },
    select: { id: true, name: true },
  });
  for (const product of withoutImage) {
    await prisma.product.update({
      where: { id: product.id },
      data: { imageUrl: imageUrlFor(product.name) },
    });
  }

  console.log(
    `Seed concluído: ${categories} categorias, ${products} produtos criados, ${withoutImage.length} imagens adicionadas.`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
