import wixSeo from 'wix-seo';

$w.onReady(function () {
  $w('#dynamicDataset').onReady(() => {
    const item = $w('#dynamicDataset').getCurrentItem();

    // Set dynamic title from CMS
    wixSeo.setTitle(item.metaTitle);

    // Set dynamic meta description from CMS
    wixSeo.setMetaTags([
      { name: 'description', content: item.metaDescription }
    ]);

    // Your existing FAQ code continues below...
    const faqs = item.faqs;
    if (!faqs || !faqs.length) return;

    $w('#faqRepeater').data = faqs.map((faq, index) => ({
      _id: String(index),
      question: faq.question,
      answer: faq.answer
    }));

    $w('#faqRepeater').onItemReady(($item, itemData) => {
      $item('#questionText').text = itemData.question;
      $item('#answerText').text = itemData.answer;
      $item('#answerBox').collapse();
      $item('#plusText').text = '+';

      $item('#itemBox').onClick(() => {
        const answer = $item('#answerBox');
        const icon = $item('#plusText');
        if (answer.collapsed) {
          answer.expand();
          icon.text = '×';
        } else {
          answer.collapse();
          icon.text = '+';
        }
      });
    });

  });
});