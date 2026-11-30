/* All page content lives here.
   Every tile keeps its asset's own proportions: ratios come from assets/ch1/manifest.js (written by the build script),
   so nothing is cropped or letterboxed. A tile can lead a group: `more` holds its adapts, shown in the viewer's strip,
   and `pill` is the label on the wall tile. `rows` on a case sets how many tiles sit on each desktop row;
   `matchLast` keeps a lone final-row tile at the height of the row above it. `cols` stacks tiles in columns instead:
   [[0], [1, 2]] is a tall first tile beside two stacked ones, all ending at the same height (`maxH`).
   Asset types: video, img, ba (placeholder for a before / after). Ratios are width/height. */
window.JUPITER = (function () {
  'use strict';

  var v = function (r, l, src, poster) { return { t: 'video', r: r, l: l, src: src, poster: poster }; };
  var i = function (r, l, src) { return { t: 'img', r: r, l: l, src: src }; };
  var ba = function (l, src) { return { t: 'ba', r: '18/17', l: l, src: src }; };

  /* Real exports. `img` takes a file name from assets/ch1/{tile,viewer,thumb}; `vid` takes a looping MP4 and its poster.
     `o` sets: scroll (tall page, scrolls inside the viewer), more (adapts), pill (wall label), halves (two corner labels). */
  var S = { img: {}, video: {} };
  [1, 2, 3, 4, 5, 6].forEach(function (n) {
    var m = window['CH' + n + '_SIZES'];
    if (m) { Object.assign(S.img, m.img); Object.assign(S.video, m.video); }
  });
  var size = function (d) { return d ? d[0] + '/' + d[1] : '1/1'; };
  var dir = function (file) { return 'assets/ch' + file.charAt(0) + '/'; };
  var tall = function (file) { var d = S.img[file]; return !!d && d[1] / d[0] >= 2.5; };
  var img = function (file, l, o) {
    var IQ = '?v=4'; /* same idea as VQ below: re-exported images keep their names */
    return Object.assign({ t: 'img', r: size(S.img[file]), nr: size(S.img[file]), l: l, src: dir(file) + 'tile/' + file + '.webp' + IQ, tile: dir(file) + 'tile/' + file + '.webp' + IQ,
      full: dir(file) + 'viewer/' + file + '.webp' + IQ, thumb: dir(file) + 'thumb/' + file + '.webp' + IQ }, tall(file) ? { scroll: true } : {}, o || {});
  };
  var vid = function (file, l, o) {
    /* VQ: the video files keep their names when re-exported, so bump it to make browsers drop a cached older cut */
    var VQ = '?v=4';
    return Object.assign({ t: 'video', r: size(S.video[file]), l: l, src: dir(file) + 'motion/' + file + '.mp4' + VQ,
      poster: dir(file) + 'motion/' + file + '-poster.webp' + VQ, thumb: dir(file) + 'motion/' + file + '-poster.webp' + VQ }, o || {});
  };

  /* An ad concept: its 4:5 feed version leads, and the 1:1, 9:16 and 1.91:1 versions are its adapts. */
  var ad = function (key, headline) {
    return img(key + '-4x5', headline, { cap: 'Feed 4:5', pill: '+3 adapts', more: [
      img(key + '-1x1', headline + ' · Square 1:1', { cap: 'Square 1:1' }), img(key + '-9x16', headline + ' · Story 9:16', { cap: 'Story 9:16' }),
      img(key + '-191x1', headline + ' · Landscape 1.91:1', { cap: 'Landscape 1.91:1' })] });
  };

  /* A tile can lead a group: `more` are its adapts, opened in the viewer's strip. The wall pill counts them. */
  var grp = function (lead, more, o) {
    var n = more.length, word = (o && o.word) || (n === 1 ? 'adapt' : 'adapts');
    return Object.assign(lead, { pill: (o && o.pill) || ('+' + n + ' ' + word), more: more });
  };
  /* a placement named after its campaign, so the viewer says which campaign it belongs to */
  var C = function (campaign, file, name) { return img(file, campaign + ' · ' + name, { cap: name }); };

  var CH = [
    { n: 1, short: 'Campaigns', title: 'Campaigns across every channel' },
    { n: 2, short: 'Performance', title: 'Performance creatives at scale' },
    { n: 3, short: 'In-app spaces', title: 'In-app creative spaces' },
    { n: 4, short: 'Systems', title: 'Illustration and icon systems' },
    { n: 5, short: 'Redesigns', title: 'Making the product better' },
    { n: 6, short: 'Beyond the screen', title: 'Beyond the screen' }
  ];

  var CASES = [
    { id: '1.1', ch: 1, title: 'Diwali Quest', line: 'Six days of tasks, diyas and up to 5,555 Jewels.',
      tags: ['In-app', 'Story', 'Carousel', 'Placements'],
      rows: [4], maxH: 440,
      assets: [
        /* journey, in order: entry, the quest, the reward pop-up (four of its 18 unlock cards, 1, 6, 12 and 18, sit in the viewer, not on the wall) */
        img('11-aw', 'Activation widget', { pill: '+10 adapts', more: [
          img('11-spotlight', 'Spotlight card'), img('11-nba', 'NBA banner'), img('11-offer', 'Offer details banner'),
          img('11-launch', 'Product launch widget'), img('11-notif', 'Notification card'), img('11-rcs', 'RCS banner'),
          img('11-bento-m', 'Bento tile, M'), img('11-bento-l', 'Bento tile, L'), img('11-bento-s', 'Bento tile, S'), img('11-sheet', 'Bottom sheet')] }),
        vid('1-1-quest', 'Quest page, screen recording', { pill: 'Full page', more: [img('11-quest-full', 'Quest page, full length', { scroll: true })] }),
        vid('1-1-success', 'Quest reward pop-up, screen recording', { pill: '+4 unlock cards', more: [
          img('11-card-1', 'Unlock card, 1 of 18 diyas'), img('11-card-6', 'Unlock card, 6 of 18 diyas'),
          img('11-card-12', 'Unlock card, 12 of 18 diyas'), img('11-card-18', 'Unlock card, 18 of 18 diyas')] }),
        /* then the story format */
        img('11-story', 'Instagram story', { pill: '+4 slides', more: [1, 2, 3, 4].map(function (n) { return img('11-slide-' + n, 'Carousel, slide ' + n); }) })
      ] },
    { id: '1.2', ch: 1, title: 'Jupiter turns 7', line: 'Seven days, seven illustrated islands, ₹777 in Jewels.',
      tags: ['In-app', 'Social', 'Widgets'],
      cols: [[0], [1, 2]], maxH: 680,
      assets: [
        vid('1-2-islands', 'Day-by-day islands'),
        img('12-aw-day', 'Activation widget', { pill: '+11 adapts', more: [
          img('12-aw-compact', 'Activation widget, compact'), img('12-spotlight', 'Spotlight card'), img('12-nba', 'NBA banner'),
          img('12-offer', 'Offer details banner'), img('12-launch', 'Product launch widget'), img('12-notif', 'Notification card'),
          img('12-rcs', 'RCS banner'), img('12-bento-m', 'Bento tile, M'), img('12-bento-l', 'Bento tile, L'),
          img('12-bento-s', 'Bento tile, S'), img('12-sheet', 'Bottom sheet')] }),
        img('12-hero', 'WhatsApp banner', { pill: '+5 slides', more: [1, 2, 3, 4, 5].map(function (n) { return img('12-slide-' + n, 'Carousel, slide ' + n); }) })
      ] },
    { id: '2.1', ch: 2, title: 'Edge+ acquisition ads', line: 'Eight concepts built for story, feed and landscape.',
      tags: ['Meta', 'Google', '4 formats'],
      rows: [4, 4],
      assets: [
        ad('21-a', 'Earn 50% rewards on your shopping'),
        ad('21-b', 'Loaded with Delights from Day 1'),
        ad('21-c', 'Powered by CSB Bank. Exclusively on Jupiter.'),
        ad('21-d', 'Turn regular spends into yearly gains'),
        ad('21-e', 'Lifetime Free RuPay Credit Card'),
        ad('21-f', 'Turn your daily UPI scans into 5% rewards'),
        ad('21-g', 'Five perks, one powerful card'),
        ad('21-h', '25% rewards on hotel and flight bookings')
      ] },
    { id: '2.2', ch: 2, title: 'Personal loan ads', line: 'One reason to apply per ad, inside compliance rules.',
      tags: ['Meta', 'Google', '4 formats'],
      rows: [3],
      assets: [
        ad('22-a', 'Personal loan from an RBI-registered NBFC'),
        ad('22-b', 'See your EMI before applying'),
        ad('22-c', 'Less paperwork. More clarity.')
      ] },
    { id: '3.1', ch: 3, title: 'Edge+ in the app', line: 'One template, a run of offers, every in-app space.',
      tags: ['Home screen', 'Pop-ups', 'CRM'],
      rows: [4, 4, 1], matchLast: true,
      assets: [
        grp(C('Free JioHotstar', '31-l1-aw', 'Activation widget'), [
          C('Free JioHotstar', '31-l1-spotlight', 'Spotlight card'), C('Free JioHotstar', '31-l1-launch', 'Product launch widget'),
          C('Free JioHotstar', '31-l1-bento-s1', 'Bento tile, S (1)'), C('Free JioHotstar', '31-l1-bento-s2', 'Bento tile, S (2)'),
          C('Free JioHotstar', '31-l1-bento-l', 'Bento tile, L'), C('Free JioHotstar', '31-l1-psm', 'PSM card'), C('Free JioHotstar', '31-l1-popup', 'Pop-up banner')]),
        grp(C('Free Amazon Prime Lite', '31-l2-aw', 'Activation widget'), [
          C('Free Amazon Prime Lite', '31-l2-spotlight', 'Spotlight card'), C('Free Amazon Prime Lite', '31-l2-nba', 'NBA banner'),
          C('Free Amazon Prime Lite', '31-l2-launch', 'Product launch widget'), C('Free Amazon Prime Lite', '31-l2-bento-m', 'Bento tile, M'),
          C('Free Amazon Prime Lite', '31-l2-bento-l', 'Bento tile, L'), C('Free Amazon Prime Lite', '31-l2-bento-s', 'Bento tile, S'),
          C('Free Amazon Prime Lite', '31-l2-psm', 'PSM card'), C('Free Amazon Prime Lite', '31-l2-psm-small', 'PSM card, small'),
          C('Free Amazon Prime Lite', '31-l2-cvp', 'CVP list item'), C('Free Amazon Prime Lite', '31-l2-notif', 'Notification card'),
          C('Free Amazon Prime Lite', '31-l2-offer', 'Offer details banner'), C('Free Amazon Prime Lite', '31-l2-whatsapp', 'WhatsApp banner'),
          C('Free Amazon Prime Lite', '31-l2-rcs', 'RCS banner')]),
        grp(C('Jewels, Jupiter Store', '31-l3-aw', 'Activation widget'), [
          C('Jewels, Jupiter Store', '31-l3-offer', 'Offer details banner'), C('Jewels, Jupiter Store', '31-l3-page', 'Offer details page')]),
        grp(C("Valentine's special", '31-l4-aw', 'Activation widget'), [
          C("Valentine's special", '31-l4-offer', 'Offer details banner'), C("Valentine's special", '31-l4-page', 'Offer details page'),
          C("Valentine's special", '31-l4-rcs', 'RCS banner'), C("Valentine's special", '31-l4-emailer', 'Emailer, alternate')]),
        grp(C('Sankranti digital gold', '31-l5-aw', 'Activation widget'), [
          C('Sankranti digital gold', '31-l5-offer', 'Offer details banner'), C('Sankranti digital gold', '31-l5-whatsapp', 'WhatsApp banner')]),
        grp(C('Apple TV referral', '31-l6-aw', 'Activation widget'), [
          C('Apple TV referral', '31-l6-spotlight', 'Spotlight card'), C('Apple TV referral', '31-l6-launch', 'Product launch widget'),
          C('Apple TV referral', '31-l6-popup', 'Pop-up banner'), C('Apple TV referral', '31-l6-teaser', 'Teaser landing page'),
          C('Apple TV referral', '31-l6-referral', 'Referral landing page')]),
        C('Rewards Royale', '31-l7-aw', 'Activation widget'),
        grp(C('Home screen templates', '31-l7-spotlight', 'Spotlight card, flights'), [
          C('Home screen templates', '31-l7-spotlight-2', 'Spotlight card, PRO'),
          C('Home screen templates', '31-l7-nba-insurance', 'NBA banner, insurance'), C('Home screen templates', '31-l7-nba-rupay', 'NBA banner, link RuPay'),
          C('Home screen templates', '31-l7-nba-loans', 'NBA banner, loans'), C('Home screen templates', '31-l7-nba-upi', 'NBA banner, UPI Lite'),
          C('Home screen templates', '31-l7-nba-aurora', 'NBA banner, Aurora waitlist')]),
        grp(C('This Navratri', '31-l7-aw-2', 'Activation widget'), [
          C('This Navratri', '31-l7-offers', 'Offers'), C('This Navratri', '31-l7-notif', 'Notification card'),
          C('This Navratri', '31-l7-rcs', 'RCS banner'), C('This Navratri', '31-l7-whatsapp', 'WhatsApp banner'),
          C('This Navratri', '31-l7-bento-m', 'Bento tile, M'), C('This Navratri', '31-l7-page', 'Offer details page'),
          C('This Navratri', '31-l7-email', 'Email, modular page')])
      ] },
    { id: '3.2', ch: 3, title: 'Payment success', line: 'A routine confirmation, made a small win.',
      tags: ['UPI', 'Jewels', 'Auto-invest'],
      assets: [
        vid('3-2-sip', 'Payment success · UPI payment, Jewels and auto-invest, screen recording')
      ] },
    { id: '4.1', ch: 4, title: 'Illustrations', line: 'A flat house style for products and the app icon.',
      tags: ['Bonds', 'App icon'],
      rows: [2], keepRows: true, maxH: 280,
      assets: [
        img('41-bond-set', 'Government and gold bond illustrations, ten in one set'),
        img('41-app-ios', 'App icon')
      ] },
    { id: '4.2', ch: 4, title: 'Error and empty states', line: 'What went wrong, and what to do next.',
      tags: ['Errors', 'Empty'],
      rows: [2], keepRows: true, maxH: 400,
      assets: [
        img('42-empty-set', 'Empty and error states, illustrations'),
        grp(C('Error states', '42-err-4', 'Session expired'), [
          C('Error states', '42-err-1', 'Term plan not offered'), C('Error states', '42-err-3', 'Blurry ID'),
          C('Error states', '42-err-5', 'Wrong MPIN'), C('Error states', '42-err-6', 'Something went wrong'),
          C('Error states', '42-err-8', 'Unable to fetch details'), C('Error states', '42-err-9', 'Temporary system issue'),
          C('Error states', '42-err-aadhar', 'Aadhar and PAN not linked'), C('Error states', '42-err-fetch', 'Error fetching data')], { word: 'states' })
      ] },
    /* before / after: side by side on the wall, each labelled, each a full-length page that scrolls inside its tile
       (`inline`, framed at one phone screen by `r`). A click anywhere on a page opens the viewer; the after's screen recording sits in its strip.
       `keepRows` holds the pair on one row at every width, `maxH` caps its height. `tag` is the large Before / After label
       above each page (the grid gets room for it). */
    { id: '5.1', ch: 5, title: 'Salary account rewards', line: 'Earnings, streak bonus and milestones at a glance. Scroll each screen to compare.',
      tags: ['Salary account', 'Rewards'],
      rows: [2], keepRows: true, maxH: 680,
      assets: [
        img('51-android', 'Salary account rewards · Before', { tag: 'Before', r: '540/1170', inline: true }),
        img('51-final', 'Salary account rewards · After', { tag: 'After', r: '540/1170', inline: true, more: [
          vid('5-1-final', 'Salary account rewards · After, screen recording')] })
      ] },
    { id: '5.2', ch: 5, title: 'Rewards store', line: 'Travel, brand offers and Jewels products, sectioned. Scroll each screen to compare.',
      tags: ['Travel', 'Store', 'Jewels'],
      rows: [2], keepRows: true, maxH: 680,
      assets: [
        img('52-structure', 'Rewards store · Before', { tag: 'Before', r: '540/1170', inline: true }),
        img('52-store', 'Rewards store · After', { tag: 'After', r: '540/1170', inline: true, more: [
          vid('5-2-store', 'Rewards store · After, screen recording')] })
      ] },
    /* one case, one row: each kit leads with its front; the back, inserts and envelope open in the viewer's strip */
    { id: '6.1', ch: 6, title: 'Welcome kits and card', line: 'Two welcome kits and a travel-led card, each led by its front.',
      tags: ['Print', 'Envelope', 'Card'],
      rows: [3], maxH: 500,
      assets: [
        grp(img('61-front', 'Edge+ welcome kit · Insert front', { cap: 'Insert, front', round: true }), [
          img('61-back', 'Edge+ welcome kit · Insert back', { cap: 'Insert, back' }),
          img('61-envelope', 'Edge+ welcome kit · Envelope', { cap: 'Envelope' })], { word: 'pieces' }),
        grp(img('62-front', 'Edge+ card · front', { cap: 'Front', round: true }), [
          img('62-back', 'Edge+ card · back', { cap: 'Back' })], { pill: 'Back' }),
        grp(img('63-front', 'Flare debit card kit · Front', { cap: 'Front', round: true }), [
          img('63-back', 'Flare debit card kit · Back', { cap: 'Back' }),
          img('63-envelope-front', 'Flare debit card kit · Envelope, front', { cap: 'Envelope, front' }),
          img('63-envelope-back', 'Flare debit card kit · Envelope, back', { cap: 'Envelope, back' })], { word: 'pieces' })
      ] }
  ];

  return { CH: CH, CASES: CASES };
})();
