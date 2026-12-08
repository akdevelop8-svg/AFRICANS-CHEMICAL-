import type { Language } from '../types/domain';

export const TRANSLATIONS = {
  am: {
    brandName: 'AFRICANS CHEMICAL',
    brandSubtitleAm: 'አፍሪካንስ ኬሚካል',
    nav: {
      home: 'መነሻ',
      about: 'ስለ እኛ',
      services: 'አገልግሎቶች',
      equipment: 'መሣሪያዎች',
      safety: 'ደህንነት እና ተገዢነት',
      news: 'ዜና እና ማስታወቂያ',
      contact: 'ያግኙን',
      login: 'ግባ',
      myAccount: 'መለያዬ',
      dashboard: 'ዳሽቦርድ',
      cart: 'ጋሪ',
      notifications: 'መልዕክቶች',
      menu: 'ምናሌ',
      closeMenu: 'ምናሌ ዝጋ',
    },
    lang: {
      label: 'ቋንቋ',
      amharic: 'አማርኛ',
      english: 'English',
      switchTo: 'English',
    },
    theme: {
      label: 'ገጽታ',
      light: 'ብሩህ',
      dark: 'ጨለማ',
      toggleToDark: 'ወደ ጨለማ ገጽታ ቀይር',
      toggleToLight: 'ወደ ብሩህ ገጽታ ቀይር',
    },
    common: {
      readMore: 'ተጨማሪ ያንብቡ',
      readLess: 'ያሳንሱ',
    },
    home: {
      kicker: 'አዲስ አበባ፣ ኢትዮጵያ · መርካቶ፣ ሰባተኛ አካባቢ፣ ዋይ.ዜድ ሕንፃ፣ ቢሮ ቁጥር 200',
      headline: 'በኬሚካል እና በኢንዱስትሪ አቅርቦት ታማኝ አጋርዎ',
      subheadline: 'ጥራት ያለው አቅርቦት፣ ጠንካራ የማምረቻ ንግድ።',
      heroBody:
        'አፍሪካንስ ኬሚካል በመላው ኢትዮጵያ ለሚገኙ የሳሙና፣ የዲተርጀንት እና የጽዳት ምርት አምራቾች የተደራጀ የኢንዱስትሪ አቅርቦት እና ሙያዊ ድጋፍ ይሰጣል።',
      ctaPrimary: 'የመሣሪያ ካታሎግ ይመልከቱ',
      ctaSecondary: 'ስለ እኛ',
      trustItems: [
        { title: 'የተረጋገጠ ጥራት', desc: 'አስተማማኝ አሠራር' },
        { title: 'ቀጥተኛ መገናኛ', desc: 'የማሳወቂያ መልዕክት ሳጥን' },
        { title: 'የደህንነት ሰነድ', desc: 'የSDS እና የGHS ግንዛቤ' },
        { title: 'የኢንዱስትሪ አጋርነት', desc: 'ለዘላቂ ዕድገት' },
      ],
      introHeading: 'የተደራጀ የኢንዱስትሪ አቅርቦት አጋርነት',
      introBody:
        'በአዲስ አበባ መርካቶ ሰባተኛ አካባቢ ዋይ.ዜድ ሕንፃ ቢሮ ቁጥር 200 የሚገኘው አፍሪካንስ ኬሚካል፣ ለአምራቾች የተደራጀ የአቅርቦት እና የንግድ አገልግሎት ያቀርባል።',
      introExtra:
        'የሳሙና፣ የዲተርጀንት እና የጽዳት ምርት አምራቾችን ሥራ ለማቀላጠፍ ግልጽ የንግድ ትስስር፣ የመሣሪያ አቅርቦት እና ትክክለኛ የሰነድ ድጋፍ እንሰጣለን።',
      catalogPreviewHeading: 'የጸደቁ የኢንዱስትሪ መሣሪያዎች ካታሎግ',
      catalogPreviewSub:
        'ለአምራቾች የተፈቀዱ ኬሚካል ያልሆኑ የማምረቻ፣ የመሙያ እና የመለኪያ መሣሪያዎች',
      viewAllEquipment: 'ሁሉንም መሣሪያዎች ይመልከቱ',
      servicesEyebrow: 'አገልግሎቶቻችን',
      servicesHeading: 'ሁሉን አቀፍ የኢንዱስትሪ ንግድ መፍትሄዎች',
      servicesSub:
        'ከኢንዱስትሪ አቅርቦት ትብብር እስከ ሙያዊ ሰነድ ድጋፍ ድረስ ለላቀ ውጤት ቁርጠኞች ነን።',
      viewAllServices: 'ሁሉንም አገልግሎቶች ይመልከቱ',
      safetyBannerTitle: 'የደህንነት መረጃ ሰነድ (SDS) እና የጂ.ኤች.ኤስ (GHS) ተገዢነት',
      safetyBannerDesc:
        'ትክክለኛ የኬሚካል ምደባ እና የተረጋገጠ የደህንነት ሰነድ ለሠራተኞች ደህንነት መሠረታዊ ናቸው።',
      safetyBannerCta: 'የደህንነት ማዕከሉን ያንብቡ',
      locationCardTitle: 'ዋና ቢሮ እና አድራሻ',
      latestNewsHeading: 'የቅርብ ጊዜ የኩባንያ ማስታወቂያዎች',
      viewAllNews: 'ሁሉንም ዜናዎች ይመልከቱ',
      contactSectionTitle: 'ከቡድናችን ጋር ይገናኙ',
      contactSectionSub:
        'ለኩባንያ መረጃ፣ ለንግድ አጋርነት ወይም ለአጠቃላይ ጥያቄዎች የእኛን የአዲስ አበባ ቢሮ ያግኙ።',
      contactSectionCta: 'የጥያቄ ቅጽ ይሙሉ',
    },
    about: {
      title: 'ስለ አፍሪካንስ ኬሚካል',
      subtitle: 'በአዲስ አበባ፣ ኢትዮጵያ ለማምረቻ ንግዶች የተደራጀ የኢንዱስትሪ አቅርቦት እና ድጋፍ',
      overviewTitle: 'የኩባንያ አጠቃላይ እይታ',
      missionTitle: 'ተልዕኳችን',
      visionTitle: 'ራዕያችን',
      valuesTitle: 'የኩባንያው እሴቶች',
      valuesList: [
        {
          title: 'ጥራት እና ተጠያቂነት',
          body: 'በሁሉም የንግድ ግንኙነቶች እና የውስጥ ሰነድ አያያዝ ላይ ግልጽነትን እና ተጠያቂነትን እንጠብቃለን።',
        },
        {
          title: 'ደህንነት በመጀመሪያ',
          body: 'የኬሚካል አደጋ ምደባ እና የደህንነት መረጃ ሰነዶች በሙያዊ ግምገማ መረጋገጣቸውን እናረጋግጣለን።',
        },
        {
          title: 'የአጋርነት ትብብር',
          body: 'ከአገር ውስጥ የሳሙና፣ የዲተርጀንት እና የጽዳት ምርት አምራቾች ጋር ዘላቂ የንግድ ግንኙነት እንገነባለን።',
        },
      ],
      commitmentTitle: 'ለጥራት እና ኃላፊነት የተሞላበት ንግድ ያለን ቁርጠኝነት',
      locationTitle: 'የቢሮ መገኛ አድራሻ',
      locationNote:
        'ዋይ.ዜድ (Y.Z) ሕንፃ፣ ቢሮ ቁጥር 200፣ ሰባተኛ፣ መርካቶ፣ አዲስ አበባ፣ ኢትዮጵያ',
    },
    services: {
      title: 'አገልግሎቶቻችን',
      subtitle: 'ለኢትዮጵያ አምራቾች እና የኢንዱስትሪ ንግድ አጋሮች የተረጋገጡ የድጋፍ አገልግሎቶች',
      disclaimer:
        'ማሳሰቢያ፡ ይህ ገጽ አጠቃላይ የንግድ እና የድጋፍ አገልግሎቶችን ብቻ ያቀርባል። የኬሚካል ቀመሮች፣ የዝግጅት መመሪያዎች ወይም የአጠቃቀም ሂደቶች በድረ-ገጹ ላይ አይታተሙም።',
      items: [
        {
          num: '01.',
          title: 'የንግድ ድጋፍ',
          summary:
            'ለሳሙና፣ ለዲተርጀንት እና ለጽዳት ምርት አምራቾች የአቅርቦት ዕቅድ፣ የንግድ ትስስር እና የአሠራር ቅንጅት ድጋፍ።',
          points: [
            'የኢንዱስትሪ ንግድ ምክክር እና የአጋርነት መረጃ',
            'ለአምራች ድርጅቶች የተደራጀ የቢሮ አገልግሎት',
            'የአቅርቦት ሰንሰለት ግንኙነት ማቀላጠፍ',
          ],
        },
        {
          num: '02.',
          title: 'የቴክኒክ ድጋፍ',
          summary:
            'ስለ ኢንዱስትሪ መሣሪያ ዝርዝሮች፣ የማሸጊያ ደረጃዎች እና የሰነድ መስፈርቶች አጠቃላይ መረጃ።',
          points: [
            'አጠቃላይ የመሣሪያ እና የማምረቻ ሂደት መረጃ',
            'የጥራት ሰነድ እና የዝርዝር መግለጫ ግንዛቤ',
            'ተገቢ የሆነ የንግድ ማጣቀሻ ድጋፍ',
          ],
        },
        {
          num: '03.',
          title: 'ሥልጠና እና ትምህርት',
          summary:
            'ስለ ደህንነት መረጃ ሰነድ (SDS) አነባበብ፣ የጂ.ኤች.ኤስ (GHS) ምልክቶች ግንዛቤ እና የሰነድ አያያዝ ትምህርታዊ ድጋፍ።',
          points: [
            'የጂ.ኤች.ኤስ (GHS) መለያ እና የምልክት ግንዛቤ',
            'የደህንነት መረጃ ሰነድ (SDS) መዋቅር ትምህርት',
            'ለአምራች ቡድኖች የግንዛቤ ማስጨበጫ መረጃ',
          ],
        },
        {
          num: '04.',
          title: 'የንግድ አጋርነት',
          summary:
            'ከአዲስ እና ነባር አምራቾች ጋር ዘላቂ የሆነ የንግድ ትብብር ለመመሥረት የሚያስችል የተደራጀ ሂደት።',
          points: [
            'የንግድ አጋርነት ምዝገባ እና የመጀመሪያ ውይይት',
            'ለረጅም ጊዜ ትብብር ግልጽ የሆነ የመገናኛ መሥመር',
            'በመርካቶ ዋይ.ዜድ ሕንፃ ቢሮ ቁጥር 200 ቀጥተኛ የአጋርነት ድጋፍ',
          ],
        },
      ],
    },
    equipment: {
      title: 'የኢንዱስትሪ መሣሪያዎች ካታሎግ',
      subtitle: 'ኬሚካል ያልሆኑ የተፈቀዱ የማምረቻ፣ የመሙያ እና የመለኪያ መሣሪያዎች',
      notice:
        'የመሣሪያ ግዢ እና ትዕዛዝ ኬሚካል ባልሆኑ የታተሙ የኢንዱስትሪ መሣሪያዎች ላይ ብቻ የተገደበ ነው።',
      searchPlaceholder: 'መሣሪያ ይፈልጉ...',
      allCategories: 'ሁሉም ምድቦች',
      empty: 'በዚህ ምድብ ውስጥ የታተመ መሣሪያ የለም።',
      viewDetails: 'ዝርዝር ይመልከቱ',
      addToCart: 'ወደ ጋሪ ጨምር',
      buyNow: 'ይግዙ',
      addedToCart: 'ወደ ጋሪ ታክሏል',
      unavailable: 'ከክምችት አልቋል',
      priceLabel: 'ዋጋ (ብር)',
      skuLabel: 'መለያ (SKU)',
      availabilityLabels: {
        IN_STOCK: 'በክምችት አለ',
        MADE_TO_ORDER: 'በትዕዛዝ የሚቀርብ',
        OUT_OF_STOCK: 'አልቋል',
      },
    },
    commerce: {
      cartTitle: 'የመሣሪያ ግዢ ጋሪ',
      emptyCart: 'በጋሪዎ ውስጥ የተመረጠ መሣሪያ የለም።',
      browseEquipment: 'መሣሪያዎችን ይመልከቱ',
      subtotal: 'ጠቅላላ ድምር',
      proceedCheckout: 'ወደ ትዕዛዝ ማጠናቀቂያ ይሂዱ',
      checkoutTitle: 'የመሣሪያ ትዕዛዝ ማጠናቀቂያ',
      checkoutNotice: 'ይህ ትዕዛዝ ኬሚካል ላልሆኑ የተፈቀዱ መሣሪያዎች ብቻ ነው።',
      placeOrder: 'ትዕዛዙን አረጋግጥ',
      orderSuccessTitle: 'ትዕዛዝዎ በተሳካ ሁኔታ ተመዝግቧል',
      loginTitle: 'ወደ መለያዎ ይግቡ',
      loginSubtitle: 'ለመግዛት ወይም የድርጅቱን መለያ ለመጠቀም በኢሜይል ወይም በተጠቃሚ ስም ይግቡ።',
      registerTitle: 'አዲስ የደንበኛ መለያ ይፍጠሩ',
      accountTitle: 'የደንበኛ መለያ እና የትዕዛዝ ታሪክ',
      orderStatusLabels: {
        PENDING: 'በመጠባበቅ ላይ',
        CONFIRMED: 'ተረጋግጧል',
        PROCESSING: 'በዝግጅት ላይ',
        COMPLETED: 'ተጠናቋል',
        CANCELLED: 'ተሰርዟል',
      },
    },
    safety: {
      title: 'ደህንነት እና ተገዢነት',
      subtitle: 'የደህንነት መረጃ ሰነዶች (SDS)፣ የጂ.ኤች.ኤስ (GHS) ምደባ እና የሕግ ተገዢነት ትምህርታዊ መረጃ',
      notice:
        'ይህ ገጽ ትምህርታዊ እና የግንዛቤ ማስጨበጫ መረጃን ብቻ ያቀርባል። የኬሚካል አጠቃቀም ወይም የዝግጅት መመሪያዎችን አይሰጥም።',
      sections: [
        {
          num: '01.',
          title: 'የደህንነት መረጃ ሰነድ (SDS) ምንድን ነው?',
          body: 'የደህንነት መረጃ ሰነድ (Safety Data Sheet - SDS) ስለ አንድ ቁስ አካላዊ፣ ጤናዊ እና አካባቢያዊ ባህሪያት የተደራጀ መረጃ የሚሰጥ ባለ 16 ክፍል መደበኛ ሰነድ ነው።',
        },
        {
          num: '02.',
          title: 'የጂ.ኤች.ኤስ (GHS) ምደባ ምን ማለት ነው?',
          body: 'ዓለም አቀፍ የተዋሃደ የኬሚካል ምደባ እና መለያ ሥርዓት (GHS) ኬሚካሎችን በሚፈጥሩት አደጋ መሠረት በመደበኛ ምልክቶች እና የማስጠንቀቂያ ቃላት የሚገልጽ መስፈርት ነው።',
        },
        {
          num: '03.',
          title: 'ትክክለኛ የኬሚካል ምደባ ለምን ያስፈልጋል?',
          body: 'ትክክለኛ ምደባ ካልተደረገ የአደጋ ስጋት ሊታለፍ ወይም በተሳሳተ መንገድ ሊገመት ይችላል። የስጋት ደረጃ በተረጋገጠ የSDS ሰነድ ብቻ መወሰን አለበት።',
        },
        {
          num: '04.',
          title: 'የደህንነት ሰነዶች ለምን መረጋገጥ አለባቸው?',
          body: 'የሰነዱን የወጣበት ቀን፣ የግምገማ ቀን እና የምደባ ምንጭ በየጊዜው ማረጋገጥ የውስጥ መዝገቦች ወቅታዊ እና ትክክለኛ መሆናቸውን ያረጋግጣል።',
        },
        {
          num: '05.',
          title: 'የሚመለከታቸው ሕጎች እና የሙያዊ ግምገማ አስፈላጊነት',
          body: 'የአገር ውስጥ የአካባቢ ጥበቃ፣ የሠራተኛ ደህንነት እና የንግድ ደንቦችን ማክበር ኃላፊነት የተሞላበት አሠራር መሠረት ነው።',
        },
      ],
    },
    news: {
      title: 'ዜና እና ማስታወቂያዎች',
      subtitle: 'ከአፍሪካንስ ኬሚካል የታተሙ የኩባንያ መረጃዎች እና ማስታወቂያዎች',
      searchPlaceholder: 'ማስታወቂያዎችን ይፈልጉ...',
      all: 'ሁሉም',
      empty: 'ከፍለጋዎ ጋር የሚዛመድ የታተመ ማስታወቂያ አልተገኘም።',
      readMore: 'ሙሉውን ያንብቡ',
      closeArticle: 'ዝጋ',
    },
    contact: {
      title: 'ያግኙን',
      subtitle: 'ለኩባንያ መረጃ፣ ለንግድ አጋርነት እና ለአጠቃላይ የድረ-ገጽ ጥያቄዎች',
      notice:
        'ይህ ቅጽ ለአጠቃላይ የድርጅት መረጃ እና የንግድ አጋርነት ጥያቄዎች ብቻ ነው። የኬሚካል ምርት ትዕዛዝ ወይም የዋጋ ጥያቄ አያስተናግድም።',
      locationTitle: 'የኩባንያው መገኛ አድራሻ',
      locationDetails:
        'ዋይ.ዜድ (Y.Z) ሕንፃ፣ ቢሮ ቁጥር 200፣ ሰባተኛ፣ መርካቶ፣ አዲስ አበባ፣ ኢትዮጵያ',
      formTitle: 'አጠቃላይ የድርጅት መጠይቅ',
      fields: {
        fullName: 'ሙሉ ስም *',
        organization: 'ድርጅት / ፋብሪካ (አማራጭ)',
        phoneOrContact: 'ስልክ ቁጥር ወይም መገናኛ *',
        topic: 'የጥያቄው ርዕስ *',
        subject: 'ርዕሰ ጉዳይ *',
        message: 'ዝርዝር መልዕክት *',
        submit: 'ጥያቄውን ይላኩ',
        submitting: 'በመላክ ላይ...',
      },
      topics: {
        COMPANY_INFO: 'የኩባንያ መረጃ ጥያቄ',
        BUSINESS_PARTNERSHIP: 'የንግድ አጋርነት ውይይት',
        GENERAL_WEBSITE: 'አጠቃላይ የድረ-ገጽ ጥያቄ',
      },
      validation: {
        required: 'ይህ ቦታ መሞላት አለበት።',
        tooShort: 'እባክዎ በቂ መረጃ ያስገቡ።',
        invalidTopic: 'እባክዎ ትክክለኛ የጥያቄ ርዕስ ይምረጡ።',
      },
      successTitle: 'ጥያቄዎ በተሳካ ሁኔታ ተልኳል',
      successBody:
        'መልዕክትዎ ለአፍሪካንስ ኬሚካል የአስተዳደር ቡድን ደርሷል። አስፈላጊ ሲሆን በሰጡት መገናኛ መሠረት ምላሽ እንሰጣለን።',
      sendAnother: 'ሌላ መልዕክት ይላኩ',
    },
    footer: {
      navigation: 'ገጾች',
      locationLabel: 'አድራሻ',
      copyright: '© 2026 AFRICANS CHEMICAL. መብቱ በሕግ የተጠበቀ ነው።',
    },
    admin: {
      portalTitle: 'የአስተዳደር ሥርዓት',
      identifierLabel: 'ኢሜይል ወይም የተጠቃሚ ስም',
      passwordLabel: 'የይለፍ ቃል',
      rememberLabel: 'ክፍለ ጊዜውን አስታውስ',
      forgotPassword: 'የይለፍ ቃል ረስተዋል?',
      signInBtn: 'ግባ',
      signOut: 'ውጣ',
      publicSite: 'ወደ ሕዝብ ድረ-ገጽ',
      sections: {
        overview: 'አጠቃላይ እይታ',
        websiteContent: 'የድረ-ገጽ ይዘት (CMS)',
        equipment: 'የመሣሪያዎች አስተዳደር',
        products: 'የውስጥ ኬሚካል መዝገቦች',
        safety: 'የደህንነት ሰነዶች (SDS)',
        categories: 'ምድቦች',
        customers: 'የደንበኞች መለያ',
        orders: 'የመሣሪያ ትዕዛዞች',
        news: 'የዜና አስተዳደር',
        enquiries: 'አጠቃላይ መጠይቆች',
        messages: 'የማሳወቂያ መልዕክቶች',
        analytics: 'የድረ-ገጽ ትንታኔ',
        users: 'የሠራተኞች አስተዳደር',
        logs: 'የእንቅስቃሴ መዝገቦች',
        settings: 'ቅንብሮች',
      },
      stats: {
        totalProducts: 'ጠቅላላ የውስጥ መዝገቦች',
        lowRisk: 'ዝቅተኛ ስጋት (LOW)',
        mediumRisk: 'መካከለኛ ስጋት (MEDIUM)',
        highRisk: 'ከፍተኛ ስጋት (HIGH)',
        awaitingReview: 'ግምገማ የሚጠብቁ',
        publishedNews: 'የታተሙ ዜናዎች',
        totalEnquiries: 'ጠቅላላ መጠይቆች',
      },
    },
  },
  en: {
    brandName: 'AFRICANS CHEMICAL',
    brandSubtitleAm: 'አፍሪካንስ ኬሚካል',
    nav: {
      home: 'Home',
      about: 'About Us',
      services: 'Services',
      equipment: 'Equipment',
      safety: 'Safety & Compliance',
      news: 'News & Updates',
      contact: 'Contact',
      login: 'Login',
      myAccount: 'Account',
      dashboard: 'Dashboard',
      cart: 'Cart',
      notifications: 'Messages',
      menu: 'Menu',
      closeMenu: 'Close Menu',
    },
    lang: {
      label: 'Language',
      amharic: 'አማርኛ',
      english: 'English',
      switchTo: 'አማርኛ',
    },
    theme: {
      label: 'Theme',
      light: 'Light',
      dark: 'Dark',
      toggleToDark: 'Switch to Dark Mode',
      toggleToLight: 'Switch to Light Mode',
    },
    common: {
      readMore: 'Read More',
      readLess: 'Show Less',
    },
    home: {
      kicker: 'Addis Ababa, Ethiopia · Merkato, Sebategna, Y.Z Building, Office No. 200',
      headline: 'Your Trusted Partner in Chemical Solutions',
      subheadline: 'Quality Chemicals, Stronger Business.',
      heroBody:
        'AFRICANS CHEMICAL provides reliable industrial supply coordination, safety compliance support, and business services for manufacturers across Ethiopia.',
      ctaPrimary: 'Explore Equipment',
      ctaSecondary: 'About Us',
      trustItems: [
        { title: 'Quality Assured', desc: 'Verified Standards' },
        { title: 'Direct Messaging', desc: 'Live Notification Inbox' },
        { title: 'Safety Compliance', desc: 'SDS & GHS Standards' },
        { title: 'Industrial Partnership', desc: 'Long-Term Growth' },
      ],
      introHeading: 'Corporate Supply & Manufacturer Support',
      introBody:
        'Based at Y.Z Building, Office No. 200 in Sebategna, Merkato, Addis Ababa, AFRICANS CHEMICAL partners with Ethiopian soap, detergent, and cleaning-product manufacturers.',
      introExtra:
        'We focus on structured supply coordination, non-chemical manufacturing hardware, and disciplined safety documentation workflows built around long-term reliability.',
      catalogPreviewHeading: 'Approved Equipment Catalogue',
      catalogPreviewSub:
        'Non-chemical processing, filling, transfer, and weighing hardware ready to order',
      viewAllEquipment: 'View All Equipment',
      servicesEyebrow: 'Our Services',
      servicesHeading: 'Business & Technical Support',
      servicesSub:
        'Clear, reliable support services for manufacturing businesses in Ethiopia.',
      viewAllServices: 'View All Services',
      safetyBannerTitle: 'Safety Data Sheets (SDS) & GHS Compliance',
      safetyBannerDesc:
        'Accurate hazard classification and periodic documentation verification protect workplace operations.',
      safetyBannerCta: 'Read Safety & Compliance',
      locationCardTitle: 'Office Location',
      latestNewsHeading: 'Latest Updates',
      viewAllNews: 'View All Updates',
      contactSectionTitle: 'Contact Our Addis Ababa Office',
      contactSectionSub:
        'Reach out for company information, industrial partnerships, or equipment support.',
      contactSectionCta: 'Open Contact Form',
    },
    about: {
      title: 'About AFRICANS CHEMICAL',
      subtitle: 'Industrial chemical supply and business support services in Addis Ababa, Ethiopia',
      overviewTitle: 'Company Overview',
      missionTitle: 'Our Mission',
      visionTitle: 'Our Vision',
      valuesTitle: 'Company Values',
      valuesList: [
        {
          title: 'Integrity & Accountability',
          body: 'We maintain clear corporate governance, accurate internal documentation, and accountable business partnerships.',
        },
        {
          title: 'Safety Documentation First',
          body: 'Risk classifications are strictly anchored to formal Safety Data Sheets and GHS hazard standards.',
        },
        {
          title: 'Industrial Partnership',
          body: 'We collaborate respectfully with Ethiopian soap, detergent, and cleaning-product manufacturers.',
        },
      ],
      commitmentTitle: 'Commitment to Quality & Responsible Business',
      locationTitle: 'Office Location',
      locationNote:
        'Y.Z Building, Office No. 200, Sebategna, Merkato, Addis Ababa, Ethiopia',
    },
    services: {
      title: 'Corporate Services',
      subtitle: 'Verified business, informational, and partnership services for manufacturers',
      disclaimer:
        'Notice: This page outlines corporate and informational services only. Chemical recipes, formulations, and hazardous handling procedures are not published.',
      items: [
        {
          num: '01.',
          title: 'Business Support',
          summary:
            'Structured business coordination and supply-planning support for soap, detergent, and cleaning-product manufacturers in Ethiopia.',
          points: [
            'Manufacturer onboarding and business coordination',
            'Corporate desk support from Y.Z Building, Office No. 200',
            'Structured supply communication and scheduling',
          ],
        },
        {
          num: '02.',
          title: 'Technical Support',
          summary:
            'High-level informational guidance regarding industrial equipment categories, packaging standards, and documentation requirements.',
          points: [
            'Non-chemical processing equipment overviews',
            'Documentation checklist awareness',
            'General sector reference support',
          ],
        },
        {
          num: '03.',
          title: 'Training & Education',
          summary:
            'Educational briefings on understanding Safety Data Sheets (SDS), GHS hazard symbols, and record-keeping discipline.',
          points: [
            'Introduction to 16-section SDS structure',
            'GHS pictogram and signal word literacy',
            'Workplace documentation awareness sessions',
          ],
        },
        {
          num: '04.',
          title: 'Business Partnership',
          summary:
            'Clear pathways for established and emerging manufacturers seeking reliable B2B corporate collaboration.',
          points: [
            'Introductory partnership meetings',
            'Dedicated communication channels for corporate enquiries',
            'Aligned long-term industrial collaboration',
          ],
        },
      ],
    },
    equipment: {
      title: 'Industrial Equipment Catalogue',
      subtitle: 'Approved non-chemical processing, filling, transfer, and weighing machinery',
      notice:
        'Approved Equipment Only: Purchasing and cart checkout are strictly limited to published non-chemical industrial equipment.',
      searchPlaceholder: 'Search equipment...',
      allCategories: 'All Categories',
      empty: 'No published equipment items match your filters.',
      viewDetails: 'Details',
      addToCart: 'Add to Cart',
      buyNow: 'Buy',
      addedToCart: 'Added',
      unavailable: 'Out of Stock',
      priceLabel: 'Price (ETB)',
      skuLabel: 'SKU',
      availabilityLabels: {
        IN_STOCK: 'In Stock',
        MADE_TO_ORDER: 'Made to Order',
        OUT_OF_STOCK: 'Out of Stock',
      },
    },
    commerce: {
      cartTitle: 'Equipment Shopping Cart',
      emptyCart: 'Your equipment cart is currently empty.',
      browseEquipment: 'Browse Equipment Catalogue',
      subtotal: 'Estimated Subtotal',
      proceedCheckout: 'Proceed to Equipment Checkout',
      checkoutTitle: 'Equipment Checkout',
      checkoutNotice: 'Permitted non-chemical industrial equipment orders only.',
      placeOrder: 'Submit Equipment Order',
      orderSuccessTitle: 'Equipment Order Submitted',
      loginTitle: 'Sign In',
      loginSubtitle: 'Sign in with your email or username to access your account.',
      registerTitle: 'Create Customer Account',
      accountTitle: 'Customer Account & Order Tracking',
      orderStatusLabels: {
        PENDING: 'Pending Review',
        CONFIRMED: 'Confirmed',
        PROCESSING: 'Processing',
        COMPLETED: 'Completed',
        CANCELLED: 'Cancelled',
      },
    },
    safety: {
      title: 'Safety & Compliance',
      subtitle: 'Understanding Safety Data Sheets (SDS), GHS classification, and formal documentation verification',
      notice:
        'Educational Overview: This page explains safety documentation concepts and regulatory principles. It does not provide chemical-use or handling instructions.',
      sections: [
        {
          num: '01.',
          title: 'What Are Safety Data Sheets (SDS)?',
          body: 'A Safety Data Sheet (SDS) is a standardized 16-section technical document prepared by a manufacturer or qualified supplier detailing the physical, health, and environmental properties of a substance or mixture.',
        },
        {
          num: '02.',
          title: 'What Does GHS Classification Mean?',
          body: 'The Globally Harmonized System of Classification and Labelling of Chemicals (GHS) defines physical, health, and environmental hazard criteria communicated via standardized pictograms, signal words (Danger / Warning), and hazard statements.',
        },
        {
          num: '03.',
          title: 'Why Accurate Chemical Classification Matters',
          body: 'A simplified internal risk summary (LOW, MEDIUM, HIGH) must never be guessed from a product name—it must always reflect the underlying SDS and formal GHS hazard categories.',
        },
        {
          num: '04.',
          title: 'Why Safety Documentation Must Be Verified',
          body: 'Verifying classification sources, document currency, and review dates ensures internal records do not rely on outdated documentation.',
        },
        {
          num: '05.',
          title: 'Applicable Laws & Professional Review',
          body: 'Responsible industrial operations depend on compliance with applicable national environmental, workplace, and trade regulations supported by qualified professional review.',
        },
      ],
    },
    news: {
      title: 'News & Updates',
      subtitle: 'Official corporate announcements and compliance notices from AFRICANS CHEMICAL',
      searchPlaceholder: 'Search announcements...',
      all: 'All',
      empty: 'No published announcements match your search.',
      readMore: 'Read Announcement',
      closeArticle: 'Close',
    },
    contact: {
      title: 'Contact AFRICANS CHEMICAL',
      subtitle: 'General corporate enquiries, business partnerships, and website communications',
      notice:
        'General Corporate Enquiries Only: This form is strictly for company information, business partnerships, and general enquiries—not chemical product orders or quotations.',
      locationTitle: 'Corporate Location',
      locationDetails:
        'Y.Z Building, Office No. 200, Sebategna, Merkato, Addis Ababa, Ethiopia',
      formTitle: 'General Corporate Enquiry Form',
      fields: {
        fullName: 'Full Name *',
        organization: 'Company / Organization (Optional)',
        phoneOrContact: 'Phone or Preferred Contact *',
        topic: 'Enquiry Topic *',
        subject: 'Subject *',
        message: 'Message *',
        submit: 'Submit General Enquiry',
        submitting: 'Submitting...',
      },
      topics: {
        COMPANY_INFO: 'Company Information',
        BUSINESS_PARTNERSHIP: 'Business Partnership',
        GENERAL_WEBSITE: 'General Website Enquiry',
      },
      validation: {
        required: 'This field is required.',
        tooShort: 'Please provide a more complete entry.',
        invalidTopic: 'Please select a valid enquiry topic.',
      },
      successTitle: 'Enquiry Submitted Successfully',
      successBody:
        'Your general corporate enquiry has been logged for the AFRICANS CHEMICAL administration team.',
      sendAnother: 'Submit Another Enquiry',
    },
    footer: {
      navigation: 'Navigation',
      locationLabel: 'Address',
      copyright: '© 2026 AFRICANS CHEMICAL. All rights reserved.',
    },
    admin: {
      portalTitle: 'Management System',
      identifierLabel: 'Email or Username',
      passwordLabel: 'Password',
      rememberLabel: 'Keep me signed in',
      forgotPassword: 'Forgot password?',
      signInBtn: 'Sign In',
      signOut: 'Sign Out',
      publicSite: 'Public Website',
      sections: {
        overview: 'Dashboard Overview',
        websiteContent: 'Website Content',
        equipment: 'Equipment Management',
        products: 'Internal Chemical Records',
        safety: 'Safety Documents',
        categories: 'Categories',
        customers: 'Customer Accounts',
        orders: 'Equipment Orders',
        news: 'News & Updates',
        enquiries: 'General Enquiries',
        messages: 'Messages & Alerts',
        analytics: 'Website Analytics',
        users: 'Staff Management',
        logs: 'Activity Logs',
        settings: 'Settings',
      },
      stats: {
        totalProducts: 'Total Internal Records',
        lowRisk: 'Low-Risk Records',
        mediumRisk: 'Medium-Risk Records',
        highRisk: 'High-Risk Records',
        awaitingReview: 'Awaiting Review',
        publishedNews: 'Published News',
        totalEnquiries: 'General Enquiries',
      },
    },
  },
} as const;

export function getTranslations(lang: Language) {
  return TRANSLATIONS[lang];
}
