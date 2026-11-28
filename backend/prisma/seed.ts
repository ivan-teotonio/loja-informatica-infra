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
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Mechanical_Keyboard.jpg/960px-Mechanical_Keyboard.jpg',
    },
    {
      name: 'Mouse Logitech MX Master 3S',
      description: 'Mouse sem fio ergonômico com sensor de 8000 DPI.',
      price: '549.00',
      quantity: 12,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/2023_Mysz_komputerowa_Logitech_M705.jpg/960px-2023_Mysz_komputerowa_Logitech_M705.jpg',
    },
    {
      name: 'Headset HyperX Cloud II',
      description: 'Headset gamer com som surround 7.1 e microfone removível.',
      price: '399.90',
      quantity: 9,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/RGB_gaming_headset_on_desk_with_ambient_lighting.jpg/960px-RGB_gaming_headset_on_desk_with_ambient_lighting.jpg',
    },
    {
      name: 'Webcam Logitech C920x',
      description: 'Webcam Full HD com microfone estéreo e correção de luz.',
      price: '329.00',
      quantity: 15,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/54/Logitech_Brio_301_webcam_HS1.jpg/960px-Logitech_Brio_301_webcam_HS1.jpg',
    },
    {
      name: 'Mousepad Gamer XL',
      description: 'Mousepad amplo com base antiderrapante e superfície lisa.',
      price: '89.90',
      quantity: 40,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/HP_mouse_and_mousepad_20060803.jpg/960px-HP_mouse_and_mousepad_20060803.jpg',
    },
    {
      name: 'Teclado Membranoso Logitech K120',
      description: 'Teclado USB resistente a respingos, silencioso e compacto.',
      price: '99.90',
      quantity: 35,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/QWERTY_keyboard.jpg/960px-QWERTY_keyboard.jpg',
    },
    {
      name: 'Headphone Bluetooth JBL Tune 520BT',
      description: 'Fone Bluetooth com até 57 horas de bateria.',
      price: '279.00',
      quantity: 20,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/Headphones_on_white_background.jpg/960px-Headphones_on_white_background.jpg',
    },
    {
      name: 'Controle Microsoft Xbox',
      description: 'Controle sem fio compatível com PC e Xbox.',
      price: '329.90',
      quantity: 7,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Xbox-360-Wireless-Controller-White.jpg/960px-Xbox-360-Wireless-Controller-White.jpg',
    },
    {
      name: 'Hub USB 3.0 4 Portas',
      description: 'Hub USB com 4 portas de alta velocidade e alimentação externa.',
      price: '119.00',
      quantity: 25,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/2023_Hub_USB_2.0.jpg/960px-2023_Hub_USB_2.0.jpg',
    },
    {
      name: 'Cadeira Gamer Reclinável',
      description: 'Cadeira ergonômica com encosto reclinável e apoio lombar.',
      price: '1299.00',
      quantity: 4,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Gaming_chair_1.jpg/960px-Gaming_chair_1.jpg',
    },
  ],
  Hardware: [
    {
      name: 'Processador Intel Core i5-14400F',
      description: 'CPU de 10 núcleos e 16 threads para jogos e produtividade.',
      price: '1199.00',
      quantity: 8,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/2023_Intel_Core_i7_12700KF_%283%29.jpg/960px-2023_Intel_Core_i7_12700KF_%283%29.jpg',
    },
    {
      name: 'Processador AMD Ryzen 5 7600',
      description: 'CPU AM5 de 6 núcleos e 12 threads com gráficos integrados.',
      price: '1299.00',
      quantity: 6,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/2023_Intel_Core_i7_12700KF_%284%29.jpg/960px-2023_Intel_Core_i7_12700KF_%284%29.jpg',
    },
    {
      name: 'Placa de Vídeo RTX 4060 8GB',
      description: 'GPU com 8 GB GDDR6 e suporte a ray tracing.',
      price: '2199.00',
      quantity: 5,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/H%C3%A5kan_Lans_computer_color_graphics_card_Datacolor.jpg/960px-H%C3%A5kan_Lans_computer_color_graphics_card_Datacolor.jpg',
    },
    {
      name: 'Placa de Vídeo RX 7600 8GB',
      description: 'GPU AMD com 8 GB GDDR6 e alta eficiência energética.',
      price: '1899.00',
      quantity: 7,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Sapphire-Radeon-HD-5570-Video-Card.jpg/960px-Sapphire-Radeon-HD-5570-Video-Card.jpg',
    },
    {
      name: 'Memória RAM DDR4 16GB 3200MHz',
      description: 'Módulo de memória DDR4 com 16 GB e clock de 3200 MHz.',
      price: '249.00',
      quantity: 22,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/85/16_GiB-DDR4-RAM-Riegel_RAM019FIX_Small_Crop_90_PCNT.png/960px-16_GiB-DDR4-RAM-Riegel_RAM019FIX_Small_Crop_90_PCNT.png',
    },
    {
      name: 'Memória RAM DDR5 32GB 6000MHz',
      description: 'Kit dual channel DDR5 de 32 GB e 6000 MHz.',
      price: '749.00',
      quantity: 10,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Pile_of_Laptop_%26_Desktop_RAM_Memory_Modules.jpg/960px-Pile_of_Laptop_%26_Desktop_RAM_Memory_Modules.jpg',
    },
    {
      name: 'Placa-Mãe B550M WiFi',
      description: 'Placa-mãe micro ATX com soquete AM4 e Wi-Fi integrado.',
      price: '699.00',
      quantity: 9,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/2023_P%C5%82yta_g%C5%82%C3%B3wna_ASRock_A320M-DVS.jpg/960px-2023_P%C5%82yta_g%C5%82%C3%B3wna_ASRock_A320M-DVS.jpg',
    },
    {
      name: 'Fonte Corsair 650W 80 Plus Bronze',
      description: 'Fonte de 650 W com certificação 80 Plus Bronze.',
      price: '449.00',
      quantity: 14,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/ATX_Computer_power_supply_unit.jpg/960px-ATX_Computer_power_supply_unit.jpg',
    },
    {
      name: 'Cooler CPU Air Tower',
      description: 'Cooler de ar com torre dupla e ventoinha de 120 mm.',
      price: '189.90',
      quantity: 30,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/2023_Ch%C5%82odzenie_procesora_Endorfy_Fera_5_ARGB.jpg/960px-2023_Ch%C5%82odzenie_procesora_Endorfy_Fera_5_ARGB.jpg',
    },
    {
      name: 'Gabinete Mid Tower com Vidro',
      description: 'Gabinete ATX com painel lateral em vidro e airflow frontal.',
      price: '349.00',
      quantity: 11,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/ATX_computer_case_-_left_-_2018-05-18.jpg/960px-ATX_computer_case_-_left_-_2018-05-18.jpg',
    },
  ],
  Armazenamento: [
    {
      name: 'SSD NVMe Kingston NV2 500GB',
      description: 'SSD NVMe PCIe 4.0 de 500 GB para upgrades rápidos.',
      price: '249.00',
      quantity: 30,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Intel_P3608_NVMe_flash_SSD%2C_PCI-E_add-in_card.jpg/960px-Intel_P3608_NVMe_flash_SSD%2C_PCI-E_add-in_card.jpg',
    },
    {
      name: 'SSD NVMe Samsung 980 1TB',
      description: 'SSD NVMe de 1 TB com alta velocidade de leitura e gravação.',
      price: '549.00',
      quantity: 18,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/2017_Dysk_SSD_Plextor_M8Pe%28Y%29_256GB.jpg/960px-2017_Dysk_SSD_Plextor_M8Pe%28Y%29_256GB.jpg',
    },
    {
      name: 'SSD SATA Crucial MX500 1TB',
      description: 'SSD SATA de 1 TB com tecnologia 3D NAND.',
      price: '429.00',
      quantity: 16,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Dual_SSD_SATA_adapter_with_Samsung_860_EVO_SSD_and_2.5-inch_enclosure.jpg/960px-Dual_SSD_SATA_adapter_with_Samsung_860_EVO_SSD_and_2.5-inch_enclosure.jpg',
    },
    {
      name: 'SSD NVMe WD Black 2TB',
      description: 'SSD NVMe de 2 TB para bibliotecas de jogos e vídeo.',
      price: '1199.00',
      quantity: 6,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/2017_Dysk_SSD_Plextor_M8Pe%28Y%29_256GB.jpg/960px-2017_Dysk_SSD_Plextor_M8Pe%28Y%29_256GB.jpg',
    },
    {
      name: 'HD Seagate BarraCuda 1TB',
      description: 'HD de 1 TB e 7200 rpm para armazenamento geral.',
      price: '299.00',
      quantity: 20,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Seagate_ST33232A_hard_disk_inner_view.jpg/960px-Seagate_ST33232A_hard_disk_inner_view.jpg',
    },
    {
      name: 'HD WD Blue 2TB',
      description: 'HD de 2 TB com cache de 256 MB e 5400 rpm.',
      price: '429.00',
      quantity: 12,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/2019_Rozebrane_dyski_twarde.jpg/960px-2019_Rozebrane_dyski_twarde.jpg',
    },
    {
      name: 'Pendrive Sandisk 64GB USB 3.0',
      description: 'Pendrive de 64 GB com leitura rápida e corpo compacto.',
      price: '79.90',
      quantity: 45,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Kingston_Technology_DataTraveler_G4_USB_flash_drive_USB_3.0_32_Gb.jpg/960px-Kingston_Technology_DataTraveler_G4_USB_flash_drive_USB_3.0_32_Gb.jpg',
    },
    {
      name: 'Cartão microSD 128GB Classe 10',
      description: 'Cartão microSD de 128 GB para câmeras e celulares.',
      price: '99.00',
      quantity: 38,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/SAMSUNG_SD_CARD_PRO_PLUS.jpg/960px-SAMSUNG_SD_CARD_PRO_PLUS.jpg',
    },
    {
      name: 'SSD Externo Portátil 1TB',
      description: 'SSD externo USB-C de 1 TB para backups em movimento.',
      price: '599.00',
      quantity: 8,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Dual_SSD_SATA_adapter_with_Samsung_860_EVO_SSD_and_2.5-inch_enclosure.jpg/960px-Dual_SSD_SATA_adapter_with_Samsung_860_EVO_SSD_and_2.5-inch_enclosure.jpg',
    },
    {
      name: 'NAS 2 Bays 4TB',
      description: 'Armazenamento em rede com duas baias e discos de 4 TB.',
      price: '1899.00',
      quantity: 3,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Netgear_ReadyNAS_NV%2B.jpg/960px-Netgear_ReadyNAS_NV%2B.jpg',
    },
  ],
  Redes: [
    {
      name: 'Roteador Wi-Fi 6 Dual Band',
      description: 'Roteador Wi-Fi 6 com duas bandas e portas Gigabit.',
      price: '499.00',
      quantity: 14,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/ELECOM_WRC-300FEBK_WPS_WiFi_router_2.jpg/960px-ELECOM_WRC-300FEBK_WPS_WiFi_router_2.jpg',
    },
    {
      name: 'Switch 8 Portas Gigabit',
      description: 'Switch não gerenciável com 8 portas 10/100/1000.',
      price: '199.00',
      quantity: 22,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Netgear_Gigabit_Switch_5-port.jpg/960px-Netgear_Gigabit_Switch_5-port.jpg',
    },
    {
      name: 'Adaptador Wi-Fi USB AC1200',
      description: 'Adaptador USB wireless dual band com antena externa.',
      price: '139.00',
      quantity: 28,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Wifi_USB_%28001%29.jpg/960px-Wifi_USB_%28001%29.jpg',
    },
    {
      name: 'Cabo Ethernet Cat6 5m',
      description: 'Cabo de rede Cat6 de 5 metros com conectores RJ45.',
      price: '39.90',
      quantity: 60,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Ethernet_connector.webp/960px-Ethernet_connector.webp',
    },
    {
      name: 'Repetidor Wi-Fi AC750',
      description: 'Repetidor de sinal com duas bandas e modo access point.',
      price: '189.00',
      quantity: 17,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Outdoors_Wireless_Access_Point.jpg/960px-Outdoors_Wireless_Access_Point.jpg',
    },
    {
      name: 'Modem Roteador 4G',
      description: 'Roteador com chip 4G para internet móvel compartilhada.',
      price: '749.00',
      quantity: 6,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Huawei-E5576-320-4G-Reise-Hotspot-LTE-Router.2.jpg/960px-Huawei-E5576-320-4G-Reise-Hotspot-LTE-Router.2.jpg',
    },
    {
      name: 'Placa de Rede PCI-E Gigabit',
      description: 'Placa de rede PCI-Express com porta Gigabit Ethernet.',
      price: '89.00',
      quantity: 19,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/GB_Network_PCI_Card.jpg/960px-GB_Network_PCI_Card.jpg',
    },
    {
      name: 'Access Point Wi-Fi 6 PoE',
      description: 'Access Point corporativo com Wi-Fi 6 e alimentação PoE.',
      price: '899.00',
      quantity: 5,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Outdoors_Wireless_Access_Point.jpg/960px-Outdoors_Wireless_Access_Point.jpg',
    },
    {
      name: 'Cabo HDMI 2.1 2m',
      description: 'Cabo HDMI 2.1 com suporte a 4K e 120 Hz.',
      price: '89.90',
      quantity: 33,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e2/HDMI_Cable_1.JPG/960px-HDMI_Cable_1.JPG',
    },
    {
      name: 'Conversor USB-C para Ethernet',
      description: 'Adaptador USB-C com porta RJ45 Gigabit.',
      price: '119.00',
      quantity: 24,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/USB_LAN_Adapter_1.jpg/960px-USB_LAN_Adapter_1.jpg',
    },
  ],
  Monitores: [
    {
      name: 'Monitor LG UltraWide 29 polegadas',
      description: 'Monitor ultra-wide de 29 polegadas com resolução 2560x1080.',
      price: '1899.00',
      quantity: 5,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/LG_L194WT-SF_LCD_monitor.jpg/960px-LG_L194WT-SF_LCD_monitor.jpg',
    },
    {
      name: 'Monitor Samsung Odyssey G5 27 polegadas',
      description: 'Monitor gamer curvo de 27 polegadas com 165 Hz.',
      price: '1699.00',
      quantity: 7,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Computer_monitor_samsung.jpg/960px-Computer_monitor_samsung.jpg',
    },
    {
      name: 'Monitor Dell 24 polegadas Full HD IPS',
      description: 'Monitor de 24 polegadas IPS com resolução Full HD.',
      price: '899.00',
      quantity: 13,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Computer_monitor.jpg/960px-Computer_monitor.jpg',
    },
    {
      name: 'Monitor AOC 27 polegadas 144Hz',
      description: 'Monitor gamer de 27 polegadas com 144 Hz e 1 ms.',
      price: '1199.00',
      quantity: 9,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/AOC_27B2H_LCD_MONITOR.jpg/960px-AOC_27B2H_LCD_MONITOR.jpg',
    },
    {
      name: 'Monitor Lenovo 22 polegadas HD',
      description: 'Monitor compacto de 22 polegadas para escritório e estudo.',
      price: '649.00',
      quantity: 18,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/LG_L194WT-SF_LCD_monitor.jpg/960px-LG_L194WT-SF_LCD_monitor.jpg',
    },
    {
      name: 'Monitor ASUS 32 polegadas 4K',
      description: 'Monitor de 32 polegadas com resolução 4K UHD e HDR.',
      price: '2499.00',
      quantity: 4,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/EIZO_Foris_FG2421_VGA_computer_monitor_displaying_test_pattern.png/960px-EIZO_Foris_FG2421_VGA_computer_monitor_displaying_test_pattern.png',
    },
    {
      name: 'Monitor Portátil 15,6 polegadas USB-C',
      description: 'Monitor portátil Full HD alimentado por USB-C.',
      price: '1299.00',
      quantity: 6,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Computer_monitor_screen_image_simulated.jpg/960px-Computer_monitor_screen_image_simulated.jpg',
    },
    {
      name: 'Suporte para Monitor Duplo',
      description: 'Suporte articulado para dois monitores com braço duplo.',
      price: '349.00',
      quantity: 15,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/24/Monitor_arm_stand_%281%29.jpg/960px-Monitor_arm_stand_%281%29.jpg',
    },
    {
      name: 'Monitor Philips 27 polegadas IPS 75Hz',
      description: 'Monitor IPS de 27 polegadas com 75 Hz e baixo consumo.',
      price: '999.00',
      quantity: 11,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Dual_monitor_setup_in_a_gaming_room_with_keyboard_and_mouse_in_focus.jpg/960px-Dual_monitor_setup_in_a_gaming_room_with_keyboard_and_mouse_in_focus.jpg',
    },
    {
      name: 'Monitor Gamer 24 polegadas 165Hz',
      description: 'Monitor de 24 polegadas com 165 Hz, 1 ms e FreeSync.',
      price: '1099.00',
      quantity: 8,
      imageUrl: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Computer_monitor.jpg/960px-Computer_monitor.jpg',
    },
  ],
};

const PLACEHOLDER_PREFIX = 'https://placehold.co/600x400/1e40af/ffffff/png?text=';

async function main(): Promise<void> {
  let categories = 0;
  let products = 0;
  let images = 0;

  for (const [name, items] of Object.entries(catalog)) {
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    categories += 1;

    const existing = await prisma.product.findMany({
      where: { categoryId: category.id },
      select: { id: true, name: true, imageUrl: true },
    });
    const byName = new Map(existing.map((product) => [product.name, product]));
    const missing = items.filter((item) => !byName.has(item.name));

    if (missing.length > 0) {
      await prisma.product.createMany({
        data: missing.map((item) => ({
          ...item,
          categoryId: category.id,
        })),
      });
      products += missing.length;
    }

    // Só troca imagens geradas pelo seed; URLs editadas à mão são preservadas.
    for (const item of items) {
      const current = byName.get(item.name);
      const isSeedImage =
        current?.imageUrl === null ||
        current?.imageUrl?.startsWith(PLACEHOLDER_PREFIX);
      if (current && isSeedImage) {
        await prisma.product.update({
          where: { id: current.id },
          data: { imageUrl: item.imageUrl },
        });
        images += 1;
      }
    }
  }

  console.log(
    `Seed concluído: ${categories} categorias, ${products} produtos criados, ${images} imagens atualizadas.`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exitCode = 1;
  });
