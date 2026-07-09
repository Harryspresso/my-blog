// store/products.js
// Static product catalog for the store. Loaded as a plain global <script>
// (no module system, matching the games/2048.js style of static JS constants).
// Exposes a single `Products` namespace object so page scripts can call
// Products.getAll() / Products.getById(id) without polluting globals with
// helper function names.

(function () {
  var PRODUCTS = [
    {
      id: 'p01',
      name: '노이즈 캔슬링 헤드폰',
      price: 259000,
      category: 'electronics',
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
      description: '주변 소음을 차단하고 몰입감 있는 사운드를 전달하는 오버이어 헤드폰입니다. 장시간 착용해도 편안한 쿠션 이어패드를 적용했습니다.'
    },
    {
      id: 'p02',
      name: '무선 이어버드',
      price: 179000,
      category: 'electronics',
      image: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=800&q=80',
      description: '가볍고 컴팩트한 완전 무선 이어버드로, 운동이나 이동 중에도 안정적으로 착용할 수 있습니다.'
    },
    {
      id: 'p03',
      name: '스마트워치',
      price: 329000,
      category: 'electronics',
      image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&q=80',
      description: '건강 지표와 알림을 손목에서 바로 확인할 수 있는 미니멀한 디자인의 스마트워치입니다.'
    },
    {
      id: 'p04',
      name: '미니멀 노트북',
      price: 1590000,
      category: 'electronics',
      image: 'https://images.unsplash.com/photo-1523205771623-e0faa4d2813d?w=800&q=80',
      description: '얇고 가벼운 바디에 강력한 성능을 담은 노트북으로, 업무와 창작 작업 모두에 적합합니다.'
    },
    {
      id: 'p05',
      name: '미니멀 백팩',
      price: 89000,
      category: 'accessories',
      image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&q=80',
      description: '군더더기 없는 실루엣과 넉넉한 수납 공간을 갖춘 데일리 백팩입니다.'
    },
    {
      id: 'p06',
      name: '클래식 선글라스',
      price: 129000,
      category: 'accessories',
      image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=800&q=80',
      description: '시대를 타지 않는 클래식한 프레임으로 어떤 스타일에도 잘 어울리는 선글라스입니다.'
    },
    {
      id: 'p07',
      name: '미니멀 손목시계',
      price: 219000,
      category: 'accessories',
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
      description: '얇은 케이스와 심플한 다이얼이 돋보이는 손목시계로, 캐주얼부터 포멀룩까지 두루 어울립니다.'
    },
    {
      id: 'p08',
      name: '화이트 스니커즈',
      price: 139000,
      category: 'apparel',
      image: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=800&q=80',
      description: '깔끔한 화이트 컬러와 편안한 착화감을 동시에 갖춘 데일리 스니커즈입니다.'
    },
    {
      id: 'p09',
      name: '미니멀 재킷',
      price: 189000,
      category: 'apparel',
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80',
      description: '불필요한 디테일을 덜어낸 심플한 실루엣의 재킷으로 사계절 레이어링에 활용하기 좋습니다.'
    },
    {
      id: 'p10',
      name: '세라믹 머그컵',
      price: 29000,
      category: 'home',
      image: 'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=800&q=80',
      description: '매끈한 세라믹 재질과 은은한 색감이 돋보이는 머그컵으로, 매일의 커피 타임을 편안하게 만들어줍니다.'
    }
  ];

  function getAll() {
    return PRODUCTS;
  }

  function getById(id) {
    return PRODUCTS.filter(function (product) {
      return product.id === id;
    })[0];
  }

  window.Products = {
    getAll: getAll,
    getById: getById
  };
})();
