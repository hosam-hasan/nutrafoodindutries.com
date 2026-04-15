const fs = require('fs');

const html = fs.readFileSync('temp_restore/index.html/product.html', 'utf-8');

const generateSection = (title, cardsHtml) => {
    return `
    <h2 style="text-align: center; margin-bottom: 2rem; color: var(--primary-color);">${title}</h2>
    <div class="product-grid" style="margin-bottom: 4rem;">
        ${cardsHtml}
    </div>
    `;
};

let outputEng = '';
let outputAr = '';

// There are 4 sections: Full Cream Milk Powder (id="1"), Al Maida Lentils (id="2"), Olive, oil and Sunflower seeds (id="3"), Other Products (id="4")
const sections = html.split('<section class="product-glass-section">').slice(1);

sections.forEach(sec => {
    // extract h2 title
    const titleMatch = sec.match(/<h2[^>]*>(.*?)<\/h2>/i);
    let title = titleMatch ? titleMatch[1].trim() : 'Products';
    title = title.replace(/Al Maida/gi, 'NUTRA FOOD'); // Rebrand!

    let cardsHtmlEng = '';
    let cardsHtmlAr = '';

    const cards = sec.split('<div class="glass-card">').slice(1);
    cards.forEach(card => {
        // img src
        const imgMatch = card.match(/<img[^>]*src="([^"]+)"/);
        const imgSrc = imgMatch ? imgMatch[1] : '';

        // title
        const h3Match = card.match(/<h3[^>]*>(.*?)<\/h3>/i);
        let h3 = h3Match ? h3Match[1].trim().replace(/Al Maida/gi, 'NUTRA FOOD') : 'Product';

        // desc
        const descMatch = card.match(/<p class="glass-desc">([^<]*)<\/p>/);
        let desc = descMatch ? descMatch[1].trim().replace(/Al Maida/gi, 'NUTRA FOOD') : '';

        // details
        let detailsMatch = card.match(/<h4>Product Details<\/h4>\s*<ul>([\s\S]*?)<\/ul>/);
        let detailsHtml = '';
        if(detailsMatch) {
            let items = detailsMatch[1].replace(/<\/li>\s*<li>/g, ' &bull; ').replace(/<\/?b>/g, '').replace(/<\/?li>/g, '').trim();
            detailsHtml = `<p style="color: var(--text-muted); font-size: 0.85rem; margin-bottom: 1rem;">${items}</p>`;
        }

        cardsHtmlEng += `
        <div class="product-item">
          <img src="${imgSrc}" alt="${h3}" class="product-img" onerror="this.src='https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400';">
          <div class="product-info">
            <h3>${h3}</h3>
            ${desc ? `<p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 0.5rem;">${desc}</p>` : ''}
            ${detailsHtml}
            <a href="contactus.html" class="btn-outline" style="color: var(--primary-color); padding: 0.5rem 1.5rem; font-size: 0.9rem;">Enquire Now</a>
          </div>
        </div>
        `;

        // Translate basic stuff roughly for Arabic if available
        let titleAr = h3;
        let descAr = desc;
        let detailsAr = detailsHtml;

        cardsHtmlAr += `
        <div class="product-item">
          <img src="${imgSrc}" alt="${titleAr}" class="product-img" onerror="this.src='https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=400';">
          <div class="product-info">
            <h3>${titleAr}</h3>
            ${descAr ? `<p style="color: var(--text-muted); font-size: 0.95rem; margin-bottom: 0.5rem;">${descAr}</p>` : ''}
            ${detailsAr}
            <a href="contactus-ar.html" class="btn-outline" style="color: var(--primary-color); padding: 0.5rem 1.5rem; font-size: 0.9rem;">اطلب الآن</a>
          </div>
        </div>
        `;
    });

    if (cards.length > 0) {
        outputEng += generateSection(title, cardsHtmlEng);
        outputAr += generateSection(title, cardsHtmlAr);
    }
});

// Update the new product files
let newProductHtml = fs.readFileSync('index.html/product.html', 'utf-8');
newProductHtml = newProductHtml.replace(/<div class="product-grid">[\s\S]*?<\/div>\s*<\/div>/, `<div class="container">\n${outputEng}\n</div>`);
fs.writeFileSync('index.html/product.html', newProductHtml);

let newProductArHtml = fs.readFileSync('index.html/product-ar.html', 'utf-8');
newProductArHtml = newProductArHtml.replace(/<div class="product-grid">[\s\S]*?<\/div>\s*<\/div>/, `<div class="container">\n${outputAr}\n</div>`);
fs.writeFileSync('index.html/product-ar.html', newProductArHtml);

console.log("Migration complete!");
