const fs = require('fs');

// returns the contents of a given file
function getContents(_path){
  try {
    return fs.readFileSync(_path, 'utf8');
  } catch (err) {
    console.error(err);
  }
}

// writes given contents into given file
function setContents(_path, _content){
  try {
    fs.writeFileSync(_path, _content);
    console.log(`File written successfully! at ${_path}`);
  } catch (err) {
    console.error(err);
  }
}

// generates a new html page
// process.env.HTML_PATH is a template html file
function newPage(_name)
{
    setContents(`${_name}.html`, getContents(process.env.HTML_PATH));
    return `${_name}.html`;
}

// given a uri and a destenation path, downloads the image from the uri and saves
// at the destination path
async function fetchImage(_uri, _name, _dest = './Page/public/images') {
  const response = await fetch(_uri);

  if (!response.ok) {
    throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
  }

  const contentType = response.headers.get('content-type') || 'image/png';
  const ext = contentType.split('/')[1]?.split(';')[0] || 'png';
  const arrayBuffer = await response.arrayBuffer();
  
  const _path = `${_dest}/${_name}.${ext}`;
  setContents(_path, Buffer.from(arrayBuffer));
  return `./${_path.replace(/^\.\/[^/]*\//, "")}`;
}


module.exports = {getContents, setContents, newPage, fetchImage};