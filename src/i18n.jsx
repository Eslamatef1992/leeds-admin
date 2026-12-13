import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STR = {
  en: {
    view_images: 'Product page images', view_images_note: 'These fill the three buttons on the product page. Save the product after uploading.',
    vi_default: '1. Default image', vi_default_hint: 'Shown first on the product page and on product cards.',
    vi_3d: '2. 3D tile image', vi_3d_hint: 'Shown under “3D Tile”. If empty, the interactive 3D tile is shown.',
    vi_floor: '3. On the floor image', vi_floor_hint: 'Shown under “On the Floor”. If empty, the 3D floor view is shown.',
    packaging: 'Packaging', pk_unit: 'Sales unit', pk_pieces: 'Pieces per box', pk_m2: 'm² per box', pk_box_kg: 'Box weight (kg)',
    pk_pallet_boxes: 'Boxes per pallet', pk_pallet_kg: 'Pallet weight (kg)', unit_M2: 'm² (square metre)', unit_PCS: 'Piece', unit_LM: 'Linear metre', unit_SET: 'Set',
    map_preview: 'Map preview (after saving)', map_none: 'Could not read a location from this link. Visitors will still get a Get directions button.',
    home_page: 'Home page', super_only_home: 'Only a super admin can edit the home page.',
    home_page_intro: 'Every text and picture on the website home page. Leave a field empty to use the built-in wording.',
    hp_banner: 'Banner', hp_banner_imgs: 'Banner tile pictures (shown with the default black banner)', hp_effects: 'Explore by effect',
    hp_effect_imgs: 'Effect card pictures', hp_featured: 'Featured tiles', hp_sizes: 'Sizes', hp_about: 'About section',
    hp_about_imgs: 'About section pictures', hp_cta: 'Bottom band (downloads and quote)',
    hp_title: 'Title', hp_text: 'Text', hp_eyebrow: 'Small label', hp_link: 'Link text', hp_btn1: 'First button', hp_btn2: 'Second button',
    hp_tiles_word: 'Word after the tile count', hp_img_note: 'If a picture is empty, a generated tile surface is shown. Portrait pictures work best.',
    b_texts_moved: 'The banner title, text and buttons are on the Home page screen.',
    banner_page: 'Home banner', banner_bg: 'Banner background', super_only_banner: 'Only a super admin can change the home banner.',
    bm_default: 'Default (black)', bm_default_d: 'The black banner with still tile images.', bm_image: 'Image', bm_image_d: 'A full-width photo.',
    bm_video: 'Video', bm_video_d: 'A silent looping video.',
    b_image: 'Banner image', b_image_hint: 'Landscape, at least 1920×1080 px, JPG or WebP under 1 MB works best.',
    b_image_mobile: 'Mobile image (optional)', b_image_mobile_hint: 'Portrait version for phones, e.g. 1080×1920 px. If empty, the main image is used.',
    b_video: 'Banner video', b_video_hint: 'MP4 (H.264) or WebM, up to 50 MB. Keep it short (10–20 s) and around 5–15 MB so it loads fast. It plays muted and loops.',
    b_poster: 'Cover image for the video', b_poster_hint: 'Shown while the video loads and on phones in data-saver mode. Use a frame from the video.',
    b_overlay: 'Dark overlay (keeps the text readable)', b_preview: 'Preview', b_texts: 'Banner texts',
    need_image: 'Please upload a banner image first.', need_video: 'Please upload a video first.',
    contact_page: 'Contact page', c_title: 'Heading', c_lead: 'Intro text', c_details: 'Contact details', c_label: 'Label', c_value: 'Value',
    c_details_note: 'Each item shows on the website with its label. Leave a value empty to hide that item.', super_only_contact: 'Only a super admin can edit the Contact page.',
    about_page: 'About page', about_intro: 'Heading and introduction', about_eyebrow: 'Small label above title', about_cards: 'Numbered cards',
    add_card: '+ Add card', card_title: 'Card title', card_text: 'Card text', no_cards: 'No cards. Add one above.',
    super_only_about: 'Only a super admin can edit the About page.',
    lists: 'Dropdown lists', search: 'Search…', add: 'Add',
    lists_intro: 'Manage the options used in product dropdowns and in the website filters. Values appear on the website once a product uses them.',
    l_size: 'Sizes', l_family: 'Colour families', l_color: 'Colours (shades)', l_thickness: 'Thickness', l_model: 'Series', l_body: 'Body type',
    l_effect: 'Effect', l_finish: 'Finish', l_cut: 'Edge', l_rough: 'Slip rating', l_faces: 'Faces',
    a_value: 'Value (code)', a_en: 'English name', a_ar: 'Arabic name', a_family: 'Family', a_hex: 'Swatch', a_order: 'Order', a_used: 'Products',
    no_values: 'No values yet.', value_note: 'Renaming a value also updates every product that uses it. A value in use cannot be removed.',
    rename_confirm: 'This value is used by {n} product(s). Rename it on all of them?', super_only: 'Only a super admin can manage dropdown lists.',
    role: 'Role', role_super: 'Super admin', role_editor: 'Editor', role_note: 'Super admins can also manage dropdown lists and admin users.',
    manage_lists: 'Manage lists', choose: '— Choose —', not_in_list: '(not in list)',
    dashboard: 'Dashboard', products: 'Products', downloads: 'Downloads', messages: 'Messages', settings: 'Site settings', admins: 'Admin users',
    sign_out: 'Sign out', admin_panel: 'Admin panel', email: 'Email', password: 'Password', sign_in: 'Sign in', signing_in: 'Signing in…',
    powered: 'Powered by', loading: 'Loading…', new_product: '+ New product', published: 'Published', featured_home: 'Featured on home',
    unread: 'Unread messages', by_effect: 'Products by effect', search_products: 'Search code, model, colour, size, factory…',
    all_effects: 'All effects', any_status: 'Any status', draft: 'Draft', code: 'Code', model: 'Model', size: 'Size', colour: 'Colour',
    finish: 'Finish', effect: 'Effect', factory: 'Factory', featured: 'Featured', status: 'Status', edit: 'Edit', delete: 'Delete',
    confirm_delete: 'Delete {x}? This cannot be undone.', back: '← Back', edit_x: 'Edit {x}',
    f_code: 'Code *', f_model: 'Model / series *', f_size: 'Size (e.g. 60X120)', f_color: 'Colour', f_finish: 'Finish (MT = matt, PL = polished)',
    f_body: 'Body type', f_cut: 'Cut (RECT = rectified)', f_effect: 'Effect (stone, wood…)', f_thickness: 'Thickness (mm)',
    f_rough: 'Slip rating (R9, R10…)', f_faces: 'Number of faces', f_sort: 'Sort order', f_factory: 'Factory (internal only)', f_family: 'Colour family (filter group)', auto: 'Automatic from colour',
    f_ref: 'Reference code (internal only)', f_desc: 'Description (English)', f_desc_ar: 'Description (Arabic)',
    images: 'Product images', drop_images: 'Drop images here or click to choose', drop_hint: 'You can select several images at once (JPG, PNG, WebP).',
    uploading: 'Uploading…', n_images: '{n} images', cover: 'Cover', set_cover: 'Set as cover', pending_upload: 'Uploads on save',
    kind_product: 'Product photo', kind_ambience: 'Ambience photo', move_left: 'Move earlier', move_right: 'Move later',
    cover_note: 'The cover is shown on product cards and used as the 3D tile surface. The first product photo becomes the cover automatically.',
    main_image: 'Main image (also used as the 3D tile texture)', save: 'Save changes', saving: 'Saving…', create: 'Create product', saved: 'Saved',
    gallery: 'Gallery and ambience photos', add_photos: '+ Product photos', add_amb: '+ Ambience photos', no_photos: 'No photos yet.', remove: 'Remove',
    prod_downloads: 'Product downloads (data sheets, textures, CAD)', add_file: '+ Add file', no_files: 'No files yet.', file_title: 'Title for this file',
    upload: 'Upload', uploading: 'Uploading…', upload_file: 'Upload file',
    dl_intro: "Catalogues, technical sheets and certificates shown on the website's Downloads page.", title: 'Title (English)', title_ar: 'Title (Arabic)',
    category: 'Category', linked_product: 'Linked product (optional)', none: 'None', file: 'File (PDF, ZIP…)', cover: 'Cover image',
    cancel: 'Cancel', add_download: 'Add download', product: 'Product', open: 'Open', no_downloads: 'No downloads yet.', confirm_del: 'Delete this?',
    cat_catalogue: 'Catalogue', cat_technical: 'Technical sheet', cat_certificate: 'Certificate', cat_installation: 'Installation', cat_other: 'Other',
    no_messages: 'No messages yet. Enquiries from the website contact form appear here.', about: 'About {x}', enquiry: 'Enquiry',
    g_home: 'Home page', hero_title: 'Hero title', hero_subtitle: 'Hero subtitle', g_about: 'About', about_title: 'About title', about_text: 'About text',
    g_contact: 'Contact', phone: 'Phone', whatsapp: 'WhatsApp number (with country code, e.g. 96512345678)', address: 'Showroom address',
    hours: 'Opening hours', map: 'Google Maps link (paste the Share link, the page address, or the Embed code). Leave empty to put the showroom address on the map.', g_social: 'Social media (icons appear in the website footer; leave empty to hide)',
    save_settings: 'Save settings', english: 'English', arabic: 'Arabic',
    name: 'Name', created: 'Created', add_admin: 'Add admin', pw8: 'Password (8+ characters)', change_pw: 'Change my password',
    current_pw: 'Current password', new_pw: 'New password', pw_changed: 'Password changed', confirm_remove: 'Remove {x}?',
    theme_light: 'Light mode', theme_dark: 'Dark mode', lang: 'العربية',
  },
  ar: {
    view_images: 'صور صفحة المنتج', view_images_note: 'تظهر هذه الصور في الأزرار الثلاثة بصفحة المنتج. احفظ المنتج بعد الرفع.',
    vi_default: '1. الصورة الافتراضية', vi_default_hint: 'تظهر أولاً في صفحة المنتج وفي بطاقات المنتجات.',
    vi_3d: '2. صورة البلاطة ثلاثية الأبعاد', vi_3d_hint: 'تظهر عند اختيار «بلاطة ثلاثية الأبعاد». إن كانت فارغة يظهر العرض التفاعلي.',
    vi_floor: '3. صورة على الأرضية', vi_floor_hint: 'تظهر عند اختيار «على الأرضية». إن كانت فارغة يظهر عرض الأرضية ثلاثي الأبعاد.',
    packaging: 'التعبئة والتغليف', pk_unit: 'وحدة البيع', pk_pieces: 'عدد القطع في الكرتونة', pk_m2: 'م² في الكرتونة', pk_box_kg: 'وزن الكرتونة (كغ)',
    pk_pallet_boxes: 'عدد الكراتين في الطبلية', pk_pallet_kg: 'وزن الطبلية (كغ)', unit_M2: 'م² (متر مربع)', unit_PCS: 'قطعة', unit_LM: 'متر طولي', unit_SET: 'طقم',
    map_preview: 'معاينة الخريطة (بعد الحفظ)', map_none: 'تعذّر قراءة الموقع من هذا الرابط. سيظهر للزوار زر الاتجاهات فقط.',
    home_page: 'الصفحة الرئيسية', super_only_home: 'تعديل الصفحة الرئيسية متاح للمشرف العام فقط.',
    home_page_intro: 'كل النصوص والصور في الصفحة الرئيسية للموقع. اترك الحقل فارغاً لاستخدام النص الافتراضي.',
    hp_banner: 'البانر', hp_banner_imgs: 'صور البلاطات في البانر (مع البانر الأسود الافتراضي)', hp_effects: 'استكشف حسب التأثير',
    hp_effect_imgs: 'صور بطاقات التأثير', hp_featured: 'البلاط المميز', hp_sizes: 'المقاسات', hp_about: 'قسم من نحن',
    hp_about_imgs: 'صور قسم من نحن', hp_cta: 'الشريط السفلي (التحميلات وطلب السعر)',
    hp_title: 'العنوان', hp_text: 'النص', hp_eyebrow: 'النص الصغير', hp_link: 'نص الرابط', hp_btn1: 'الزر الأول', hp_btn2: 'الزر الثاني',
    hp_tiles_word: 'الكلمة بعد عدد البلاطات', hp_img_note: 'إذا تُركت الصورة فارغة يظهر سطح بلاطة مولّد. الصور الطولية هي الأنسب.',
    b_texts_moved: 'عنوان البانر ونصه وأزراره موجودة في صفحة «الصفحة الرئيسية».',
    banner_page: 'بانر الصفحة الرئيسية', banner_bg: 'خلفية البانر', super_only_banner: 'تغيير بانر الصفحة الرئيسية متاح للمشرف العام فقط.',
    bm_default: 'الافتراضي (أسود)', bm_default_d: 'البانر الأسود مع صور بلاطات ثابتة.', bm_image: 'صورة', bm_image_d: 'صورة بعرض الشاشة.',
    bm_video: 'فيديو', bm_video_d: 'فيديو صامت متكرر.',
    b_image: 'صورة البانر', b_image_hint: 'صورة أفقية بمقاس 1920×1080 على الأقل، ويفضّل JPG أو WebP أقل من 1 ميغابايت.',
    b_image_mobile: 'صورة الجوال (اختياري)', b_image_mobile_hint: 'نسخة طولية للجوال مثل 1080×1920. إن تُركت فارغة تُستخدم الصورة الرئيسية.',
    b_video: 'فيديو البانر', b_video_hint: 'MP4 أو WebM حتى 50 ميغابايت. يفضّل فيديو قصير (10–20 ثانية) بحجم 5–15 ميغابايت ليتحمّل بسرعة. يعمل بدون صوت ويتكرر.',
    b_poster: 'صورة غلاف للفيديو', b_poster_hint: 'تظهر أثناء تحميل الفيديو وعلى الجوال في وضع توفير البيانات. استخدم لقطة من الفيديو.',
    b_overlay: 'تعتيم الخلفية (لوضوح النص)', b_preview: 'معاينة', b_texts: 'نصوص البانر',
    need_image: 'يرجى رفع صورة البانر أولاً.', need_video: 'يرجى رفع الفيديو أولاً.',
    contact_page: 'صفحة تواصل معنا', c_title: 'العنوان', c_lead: 'نص المقدمة', c_details: 'بيانات التواصل', c_label: 'التسمية', c_value: 'القيمة',
    c_details_note: 'يظهر كل عنصر في الموقع مع تسميته. اترك القيمة فارغة لإخفاء العنصر.', super_only_contact: 'تعديل صفحة تواصل معنا متاح للمشرف العام فقط.',
    about_page: 'صفحة من نحن', about_intro: 'العنوان والمقدمة', about_eyebrow: 'النص الصغير فوق العنوان', about_cards: 'البطاقات المرقمة',
    add_card: '+ إضافة بطاقة', card_title: 'عنوان البطاقة', card_text: 'نص البطاقة', no_cards: 'لا توجد بطاقات. أضف بطاقة من الأعلى.',
    super_only_about: 'تعديل صفحة من نحن متاح للمشرف العام فقط.',
    lists: 'القوائم المنسدلة', search: 'بحث…', add: 'إضافة',
    lists_intro: 'أدر الخيارات المستخدمة في قوائم المنتجات وفلاتر الموقع. تظهر القيم في الموقع عند استخدامها في منتج.',
    l_size: 'المقاسات', l_family: 'عائلات الألوان', l_color: 'الألوان (الدرجات)', l_thickness: 'السماكة', l_model: 'السلاسل', l_body: 'نوع الجسم',
    l_effect: 'التأثير', l_finish: 'التشطيب', l_cut: 'الحافة', l_rough: 'مقاومة الانزلاق', l_faces: 'عدد الأوجه',
    a_value: 'القيمة (الرمز)', a_en: 'الاسم بالإنجليزية', a_ar: 'الاسم بالعربية', a_family: 'العائلة', a_hex: 'اللون', a_order: 'الترتيب', a_used: 'المنتجات',
    no_values: 'لا توجد قيم بعد.', value_note: 'تغيير القيمة يحدّث كل المنتجات التي تستخدمها. لا يمكن حذف قيمة مستخدمة.',
    rename_confirm: 'هذه القيمة مستخدمة في {n} منتج. هل تريد تغييرها في جميعها؟', super_only: 'إدارة القوائم متاحة للمشرف العام فقط.',
    role: 'الصلاحية', role_super: 'مشرف عام', role_editor: 'محرر', role_note: 'المشرف العام يستطيع أيضاً إدارة القوائم والمشرفين.',
    manage_lists: 'إدارة القوائم', choose: '— اختر —', not_in_list: '(غير موجود في القائمة)',
    dashboard: 'لوحة التحكم', products: 'المنتجات', downloads: 'التحميلات', messages: 'الرسائل', settings: 'إعدادات الموقع', admins: 'المشرفون',
    sign_out: 'تسجيل الخروج', admin_panel: 'لوحة الإدارة', email: 'البريد الإلكتروني', password: 'كلمة المرور', sign_in: 'تسجيل الدخول', signing_in: 'جارٍ الدخول…',
    powered: 'تطوير', loading: 'جارٍ التحميل…', new_product: '+ منتج جديد', published: 'منشور', featured_home: 'مميز في الرئيسية',
    unread: 'رسائل غير مقروءة', by_effect: 'المنتجات حسب التأثير', search_products: 'ابحث بالرمز أو الموديل أو اللون أو المقاس أو المصنع…',
    all_effects: 'كل التأثيرات', any_status: 'كل الحالات', draft: 'مسودة', code: 'الرمز', model: 'الموديل', size: 'المقاس', colour: 'اللون',
    finish: 'التشطيب', effect: 'التأثير', factory: 'المصنع', featured: 'مميز', status: 'الحالة', edit: 'تعديل', delete: 'حذف',
    confirm_delete: 'حذف {x}؟ لا يمكن التراجع عن ذلك.', back: '→ رجوع', edit_x: 'تعديل {x}',
    f_code: 'الرمز *', f_model: 'الموديل / السلسلة *', f_size: 'المقاس (مثال 60X120)', f_color: 'اللون', f_finish: 'التشطيب (MT = مطفي، PL = لامع)',
    f_body: 'نوع الجسم', f_cut: 'القص (RECT = ريكتفايد)', f_effect: 'التأثير (حجر، خشب…)', f_thickness: 'السماكة (مم)',
    f_rough: 'مقاومة الانزلاق (R9، R10…)', f_faces: 'عدد الأوجه', f_sort: 'ترتيب العرض', f_factory: 'المصنع (داخلي فقط)', f_family: 'عائلة اللون (مجموعة التصفية)', auto: 'تلقائي حسب اللون',
    f_ref: 'الرمز المرجعي (داخلي فقط)', f_desc: 'الوصف (إنجليزي)', f_desc_ar: 'الوصف (عربي)',
    images: 'صور المنتج', drop_images: 'اسحب الصور هنا أو اضغط للاختيار', drop_hint: 'يمكنك اختيار عدة صور مرة واحدة (JPG، PNG، WebP).',
    uploading: 'جارٍ الرفع…', n_images: '{n} صور', cover: 'الغلاف', set_cover: 'تعيين كغلاف', pending_upload: 'تُرفع عند الحفظ',
    kind_product: 'صورة المنتج', kind_ambience: 'صورة أجواء', move_left: 'تقديم', move_right: 'تأخير',
    cover_note: 'تظهر صورة الغلاف في بطاقات المنتجات وتُستخدم كسطح البلاطة ثلاثية الأبعاد. أول صورة منتج تصبح الغلاف تلقائياً.',
    main_image: 'الصورة الرئيسية (تُستخدم أيضاً كخامة البلاطة ثلاثية الأبعاد)', save: 'حفظ التغييرات', saving: 'جارٍ الحفظ…', create: 'إنشاء المنتج', saved: 'تم الحفظ',
    gallery: 'صور المنتج وصور الأجواء', add_photos: '+ صور المنتج', add_amb: '+ صور الأجواء', no_photos: 'لا توجد صور بعد.', remove: 'إزالة',
    prod_downloads: 'ملفات المنتج (مواصفات، خامات، CAD)', add_file: '+ إضافة ملف', no_files: 'لا توجد ملفات بعد.', file_title: 'عنوان هذا الملف',
    upload: 'رفع', uploading: 'جارٍ الرفع…', upload_file: 'رفع ملف',
    dl_intro: 'الكتالوجات والمواصفات الفنية والشهادات المعروضة في صفحة التحميلات بالموقع.', title: 'العنوان (إنجليزي)', title_ar: 'العنوان (عربي)',
    category: 'التصنيف', linked_product: 'منتج مرتبط (اختياري)', none: 'لا يوجد', file: 'الملف (PDF، ZIP…)', cover: 'صورة الغلاف',
    cancel: 'إلغاء', add_download: 'إضافة ملف', product: 'المنتج', open: 'فتح', no_downloads: 'لا توجد ملفات بعد.', confirm_del: 'حذف هذا العنصر؟',
    cat_catalogue: 'كتالوج', cat_technical: 'مواصفات فنية', cat_certificate: 'شهادة', cat_installation: 'تركيب', cat_other: 'أخرى',
    no_messages: 'لا توجد رسائل بعد. تظهر هنا استفسارات نموذج التواصل في الموقع.', about: 'بخصوص {x}', enquiry: 'استفسار',
    g_home: 'الصفحة الرئيسية', hero_title: 'العنوان الرئيسي', hero_subtitle: 'العنوان الفرعي', g_about: 'من نحن', about_title: 'عنوان من نحن', about_text: 'نص من نحن',
    g_contact: 'التواصل', phone: 'الهاتف', whatsapp: 'رقم واتساب (مع رمز الدولة، مثال 96512345678)', address: 'عنوان صالة العرض',
    hours: 'ساعات العمل', map: 'رابط خرائط جوجل (الصق رابط المشاركة أو عنوان الصفحة أو كود التضمين). اتركه فارغاً لعرض عنوان المعرض على الخريطة.', g_social: 'وسائل التواصل (تظهر الأيقونات أسفل الموقع؛ اتركها فارغة لإخفائها)',
    save_settings: 'حفظ الإعدادات', english: 'إنجليزي', arabic: 'عربي',
    name: 'الاسم', created: 'تاريخ الإنشاء', add_admin: 'إضافة مشرف', pw8: 'كلمة المرور (8 أحرف أو أكثر)', change_pw: 'تغيير كلمة المرور',
    current_pw: 'كلمة المرور الحالية', new_pw: 'كلمة المرور الجديدة', pw_changed: 'تم تغيير كلمة المرور', confirm_remove: 'إزالة {x}؟',
    theme_light: 'الوضع الفاتح', theme_dark: 'الوضع الداكن', lang: 'English',
  },
};

const Ctx = createContext(null);

export function UiProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('leeds_admin_lang') || 'en');
  const [theme, setTheme] = useState(() => localStorage.getItem('leeds_admin_theme') || 'light');
  useEffect(() => {
    localStorage.setItem('leeds_admin_lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);
  useEffect(() => {
    localStorage.setItem('leeds_admin_theme', theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  const value = useMemo(() => ({
    lang, setLang, theme, setTheme, isAr: lang === 'ar',
    t: (k, vars) => {
      let s = STR[lang][k] ?? STR.en[k] ?? k;
      if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, b);
      return s;
    },
  }), [lang, theme]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useUi = () => useContext(Ctx);

export function UiToggles({ compact }) {
  const { t, lang, setLang, theme, setTheme } = useUi();
  return (
    <div className={`ui-toggles ${compact ? 'compact' : ''}`}>
      <button type="button" className="ghost" onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}>{t('lang')}</button>
      <button type="button" className="ghost" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} title={theme === 'light' ? t('theme_dark') : t('theme_light')}>
        {theme === 'light' ? '☾' : '☀'}
      </button>
    </div>
  );
}
