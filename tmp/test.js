import https from 'https';

https.get('https://en.wikipedia.org/w/api.php?action=query&prop=imageinfo&iiprop=url&titles=File:Korem_072_Pamungkas.png&format=json', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log(data));
});
