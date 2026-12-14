// Older, cached pages still load this file. Current pages use a native form.
for (const form of document.querySelectorAll('form.subscribe[hidden]')) {
  form.action = 'https://buttondown.com/api/emails/embed-subscribe/amysterling';
  form.method = 'post';
  const embed = document.createElement('input');
  embed.type = 'hidden';
  embed.name = 'embed';
  embed.value = '1';
  form.append(embed);
  const help = form.querySelector('.sub-msg');
  if (help) help.textContent = 'Finish signing up on Buttondown, then check your inbox.';
  form.hidden = false;
}
