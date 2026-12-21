import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/db';

async function main() {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD;
<<<<<<< HEAD
  if (!email || !password || password.length < 8 || password === 'change-this-before-seeding') throw new Error('Set OWNER_EMAIL and a unique OWNER_PASSWORD of at least 8 characters before seeding.');
=======
  if (!email || !password || password.length < 12 || password === 'change-this-before-seeding') throw new Error('Set OWNER_EMAIL and a unique OWNER_PASSWORD of at least 12 characters before seeding.');
>>>>>>> 68962a2e318dd2d50483616898f960a68bed6da1
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({ where: { email }, update: { passwordHash, role: 'owner' }, create: { id: randomUUID(), email, passwordHash, role: 'owner', name: 'Владелец Тундук', phone: '+996555123456' } });
  await prisma.setting.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });

  const categories = [
    { id: 'coffee', nameRu: 'Кофе', nameKy: 'Кофе', sortOrder: 1 },
    { id: 'tea', nameRu: 'Чай', nameKy: 'Чай', sortOrder: 2 },
    { id: 'breakfast', nameRu: 'Завтраки', nameKy: 'Эртең мененки тамак', sortOrder: 3 },
    { id: 'dessert', nameRu: 'Десерты', nameKy: 'Десерттер', sortOrder: 4 }
  ];
  for (const item of categories) await prisma.menuCategory.upsert({ where: { id: item.id }, update: item, create: item });
  const menu = [
    ['flat-white','coffee','Флэт уайт','Флэт уайт','Двойной эспрессо · молоко','Кош эспрессо · сүт',190,'photo-1461023058943-07fcbe16d735',['хит']],
    ['cappuccino','coffee','Капучино','Капучино','Классика на овсяном или обычном','Сулу же кадимки сүт менен',180,'photo-1572442388796-11668a67e53d',[]],
    ['filter','coffee','Фильтр дня','Күндүн фильтри','Зерно свежей обжарки','Жаңы куурулган дан',160,'photo-1495474472287-4d71bcdd2085',['новинка']],
    ['espresso','coffee','Эспрессо-тоник','Эспрессо-тоник','Эспрессо, тоник и апельсин','Эспрессо, тоник жана апельсин',220,'photo-1517701604599-bb29b565090c',[]],
    ['raf','coffee','Раф с халвой','Халва кошулган раф','Сливочный кофе и кунжутная халва','Каймактуу кофе жана күнжүт халвасы',240,'photo-1461023058943-07fcbe16d735',[]],
    ['matcha','tea','Матча-латте','Матча-латте','Церемониальная матча и молоко','Салтанаттуу матча жана сүт',230,'photo-1515823064-d6e0c04616a7',['веган']],
    ['tea','tea','Чай с чабрецом','Тимьян кошулган чай','Чёрный чай, мёд и горный чабрец','Кара чай, бал жана тоо тимьяны',150,'photo-1544787219-7f47ccb76574',[]],
    ['chai','tea','Облепиховый чай','Чычырканак чайы','Облепиха, апельсин и специи','Чычырканак, апельсин жана татымал',190,'photo-1576092768241-dec231879fc3',[]],
    ['porridge','breakfast','Овсяная каша','Сулу боткосу','Яблоко, мёд, орехи и корица','Алма, бал, жаңгак жана корица',260,'photo-1490645935967-10de6ba17061',['веган']],
    ['eggs','breakfast','Завтрак с яйцами','Жумурткалуу эртең мененки тамак','Тост, зелень и томаты','Тост, көк чөп жана помидор',390,'photo-1525351484163-7529414344d8',['хит']],
    ['syrniki','breakfast','Сырники','Сырник','Сметана, сезонные ягоды','Каймак жана мөмөлөр',340,'photo-1565299624946-b28f40a0ae38',[]],
    ['croissant','dessert','Круассан','Круассан','Слоёное тесто, сливочное масло','Катмар камыр, сары май',170,'photo-1555507036-ab1f4038808a',['хит']],
    ['cinnamon','dessert','Синнабон','Синнабон','Корица и сливочный крем','Корица жана каймак крем',210,'photo-1509440159596-0249088772ff',[]],
    ['cheesecake','dessert','Чизкейк','Чизкейк','Нежный сливочный сыр','Жумшак каймак сыр',260,'photo-1533134242443-d4fd215305ad',[]],
    ['honeycake','dessert','Медовик','Бал торт','Тонкие коржи и сметанный крем','Жука катмар жана каймак крем',240,'photo-1578985545062-69928b1d9587',[]],
    ['brownie','dessert','Шоколадный брауни','Шоколад брауни','Тёмный шоколад и орех','Кара шоколад жана жаңгак',220,'photo-1606313564200-e75d5e30476c',[]]
  ] as const;
  for (let index = 0; index < menu.length; index++) {
    const [id, categoryId, nameRu, nameKy, descriptionRu, descriptionKy, price, image, tags] = menu[index];
    await prisma.menuItem.upsert({ where: { id }, update: {}, create: { id, categoryId, nameRu, nameKy, descriptionRu, descriptionKy, price, imageUrl: `https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=85`, tags: [...tags], sortOrder: index + 1 } });
  }
  const tables = [['А1',2],['А2',2],['Б1',4],['Б2',4],['В1',6],['В2',8]] as const;
  for (const [name, seats] of tables) await prisma.cafeTable.upsert({ where: { id: `table-${name.toLowerCase()}` }, update: { seats }, create: { id: `table-${name.toLowerCase()}`, name, seats } });
  const photos = [
    ['photo-1445116572660-236099ec97a0','Зал кофейни'],['photo-1517248135467-4c7edcad34c4','Стол у окна'],['photo-1441986300917-64674bd600d8','Вечерний свет'],['photo-1554118811-1e0d58224f24','Кофейный столик'],['photo-1495474472287-4d71bcdd2085','Кофе на столе'],['photo-1501339847302-ac426a4a7cbb','Интерьер Тундук']
  ] as const;
  for (let index = 0; index < photos.length; index++) { const [image, altRu] = photos[index]; const id = `photo-${index + 1}`; await prisma.galleryPhoto.upsert({ where: { id }, update: {}, create: { id, url: `https://images.unsplash.com/${image}?auto=format&fit=crop&w=1200&q=85`, altRu, altKy: 'Кофекананын ичи', sortOrder: index + 1 } }); }
}

main().finally(async () => { await prisma.$disconnect(); });
