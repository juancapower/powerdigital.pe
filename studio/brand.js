const mark = document.querySelector('.brand img');
if (mark) {
  const fallback = () => {
    mark.hidden = true;
    mark.nextElementSibling.hidden = false;
  };
  mark.addEventListener('error', fallback);
  if (mark.complete && !mark.naturalWidth) fallback();
}
