const title = 'HonestUI · Landing page & docs';
const fonts = { regular: { family: 'Inter', style: 'Regular' }, bold: { family: 'Inter', style: 'Bold' } };
const screens = [
  ['01 / LANDING PAGE', 'The headline is the demo', 'The two o’s in “Good” are a working switch. Toggle it and the tide changes, along with the code shown in the headline.'],
  ['02 / GET STARTED', 'Carry the design into the docs', 'The docs got a new layout and an interactive opening so getting started feels like part of the same site.'],
  ['03 / THEME STUDIO', 'Let people try the theme', 'Light and dark modes, accents, and neutral palettes update the same preview. The example shows the attributes that drive it.'],
  ['04 / COLOR SYSTEM', 'Show colors in context', 'The color docs pair the visual comparison with reference material, so the palette is something you can see rather than just read about.'],
];
function paint(hex) {
  const color = Object.fromEntries(['r','g','b'].map((key,i)=>[key,parseInt(hex.slice(i*2,i*2+2),16)/255]));
  return [{ type: 'SOLID', color }];
}
function text(parent, label, value, x, y, width, size, color, font = fonts.regular, line = Math.round(size*1.3)) {
  const node = figma.createText();
  parent.appendChild(node);
  node.name = label;
  node.fontName = font;
  node.fontSize = size;
  node.lineHeight = { unit: 'PIXELS', value: line };
  node.fills = paint(color);
  node.textAutoResize = 'HEIGHT';
  node.resize(width, line);
  node.characters = value;
  node.x = x;
  node.y = y;
  return node;
}
function frame(parent, name, x, y, w, h, fill, radius = 0) {
  const node = figma.createFrame();
  parent.appendChild(node);
  node.name = name;
  node.resize(w, h);
  node.x = x;
  node.y = y;
  node.cornerRadius = radius;
  node.fills = paint(fill);
  return node;
}
figma.ui.onmessage = async (msg) => {
  if (msg.type !== 'screens') return;
  let board;
  try {
    const page = figma.currentPage;
    const existing = page.children.find(node => node.getPluginData('honestui-walkthrough') === '1');
    if (existing) {
      page.selection = [existing];
      figma.viewport.scrollAndZoomIntoView([existing]);
      figma.closePlugin('Walkthrough already exists on this page.');
      return;
    }
    if (!Array.isArray(msg.images) || msg.images.length !== screens.length) throw Error('Missing screenshots');
    const images = msg.images.map(bytes => figma.createImage(new Uint8Array(bytes)));
    await Promise.all(Object.values(fonts).map(font => figma.loadFontAsync(font)));
    const bounds = page.children.map(node => node.absoluteBoundingBox).filter(Boolean);
    const x = bounds.length ? Math.ceil(Math.max(...bounds.map(box => box.x+box.width)))+160 : 0;
    board = frame(page, title, x, 0, 2048, 2360, 'eef2f8');
    board.setPluginData('honestui-walkthrough', '1');
    const header = frame(board, 'Cover', 64, 64, 1920, 392, '111a2e', 24);
    text(header, 'Eyebrow', 'HONESTUI  /  REDESIGN WALKTHROUGH', 60, 56, 1350, 24, 'a9c4ff', fonts.bold);
    text(header, 'Title', 'Landing page & docs', 60, 108, 1760, 104, 'ffffff', fonts.bold, 122);
    text(header, 'Introduction', 'Design decisions and shipped screens, from the homepage tide to interactive theming in the docs.', 64, 263, 1580, 36, 'ced9ee');
    for (const [i, [label, heading, note]] of screens.entries()) {
      const card = frame(board, heading, 64+(i%2)*976, 488+Math.floor(i/2)*890, 944, 858, 'ffffff', 18);
      text(card, 'Section', label, 32, 26, 880, 18, '284bb3', fonts.bold);
      text(card, 'Heading', heading, 32, 54, 880, 38, '111a2e', fonts.bold);
      const preview = frame(card, 'Shipped screen', 32, 120, 880, 611.111, 'eef2f8', 12);
      preview.fills = [{ type: 'IMAGE', imageHash: images[i].hash, scaleMode: 'FIT' }];
      text(card, 'Design note', note, 32, 748, 880, 23, '3e4b62');
    }
    const footer = text(board, 'Figma Community link', 'Get the reusable HonestUI Figma kit ↗', 64, 2285, 1100, 24, '284bb3', fonts.bold);
    footer.hyperlink = { type: 'URL', value: 'https://www.figma.com/community/file/1709057985212656852/honest-ui-figma-kit' };
    page.selection = [board];
    figma.viewport.scrollAndZoomIntoView([board]);
    figma.closePlugin('Added the HonestUI walkthrough.');
  } catch (error) {
    board?.remove();
    figma.closePlugin(`Could not add walkthrough: ${error.message}`);
  }
};
figma.showUI(__html__, { visible: false });
