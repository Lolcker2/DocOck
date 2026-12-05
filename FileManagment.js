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

module.exports = {getContents, setContents, newPage};