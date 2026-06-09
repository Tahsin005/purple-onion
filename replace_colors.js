const fs = require('fs');
const path = require('path');

const files = [
  'frontend/src/styles/global.css',
  'frontend/src/components/BlogList.css',
  'frontend/src/components/BlogPost.css'
];

const replacements = [
  // Primary: #B13BFF (177, 59, 255)
  { regex: /#a855f7/gi, replacement: '#B13BFF' },
  { regex: /rgba\(\s*168\s*,\s*85\s*,\s*247/g, replacement: 'rgba(177, 59, 255' },
  
  // Primary hover (used in some gradients): slightly darker/more intense
  { regex: /#9333ea/gi, replacement: '#9e21e6' },
  
  // Secondary: #471396 (71, 19, 150)
  { regex: /#d8b4fe/gi, replacement: '#471396' },
  { regex: /rgba\(\s*216\s*,\s*180\s*,\s*254/g, replacement: 'rgba(71, 19, 150' },
  
  // Accent: #FFCC00 (255, 204, 0)
  { regex: /#facc15/gi, replacement: '#FFCC00' },
  
  // BG Dark: #090040 (9, 0, 64)
  { regex: /#080810/gi, replacement: '#090040' },
  { regex: /rgba\(\s*8\s*,\s*8\s*,\s*16/g, replacement: 'rgba(9, 0, 64' },
  { regex: /rgba\(\s*8\s*,\s*6\s*,\s*24/g, replacement: 'rgba(9, 0, 64' },
  { regex: /rgba\(\s*20\s*,\s*14\s*,\s*38/g, replacement: 'rgba(9, 0, 64' },
  { regex: /#080c1c/gi, replacement: '#090040' },
  { regex: /#0c0820/gi, replacement: '#090040' },
  
  // Other purples in ambient gradients (mapping to the new spectrum)
  { regex: /rgba\(\s*147\s*,\s*51\s*,\s*234/g, replacement: 'rgba(142, 45, 214' }, 
  { regex: /rgba\(\s*88\s*,\s*28\s*,\s*235/g, replacement: 'rgba(71, 19, 150' },
  { regex: /rgba\(\s*67\s*,\s*20\s*,\s*200/g, replacement: 'rgba(51, 10, 110' },
  { regex: /rgba\(\s*196\s*,\s*100\s*,\s*255/g, replacement: 'rgba(202, 107, 255' },
  { regex: /rgba\(\s*139\s*,\s*92\s*,\s*246/g, replacement: 'rgba(102, 38, 204' },
  
  // Update text colors for better contrast
  { regex: /--text-secondary:\s*#b8aacf/g, replacement: '--text-secondary: #c9bcfa' },
  { regex: /--text-muted:\s*#7a6f99/g, replacement: '--text-muted: #958bc2' }
];

files.forEach(file => {
  const filepath = path.join('/home/tahsin005/Downloads/Codes/bits-and-pieces/pets/discord-as-database', file);
  if (fs.existsSync(filepath)) {
    let content = fs.readFileSync(filepath, 'utf8');
    replacements.forEach(({ regex, replacement }) => {
      content = content.replace(regex, replacement);
    });
    fs.writeFileSync(filepath, content, 'utf8');
    console.log('Updated: ' + file);
  } else {
    console.log('File not found: ' + filepath);
  }
});
