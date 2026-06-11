export function submitEsewaForm(
  url: string,
  params: Record<string, string | number>,
) {
  const form = document.createElement('form');
  form.method = 'POST';
  form.action = url;

  for (const [key, value] of Object.entries(params)) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = key;
    input.value = String(value);
    form.appendChild(input);
  }

  document.body.appendChild(form);
  form.submit();
}
