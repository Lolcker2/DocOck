const { google } = require('googleapis');
require('dotenv').config();
const { exec } = require('child_process');
const http = require('http');
const url = require('url');
const destroyer = require('server-destroy');
const {getHtml} = require('./DynamicHtml');
const {getContents, setContents, newPage} = require('./FileManagment');

// given an authorized client, return all tabs of a given document
async function fetchDocs(client)
{
  const docs = google.docs({ version: 'v1', auth: client });
  const result = await docs.documents.get({
    documentId: process.env.DOCUMENTID,
    includeTabsContent: true,
  });
  
  return result.data.tabs

  // title -> result.data.tabs[0].tabProperties.title

  //paragraph.elements[].textRun.textStyle.weightedFontFamily .fontFamily
  //paragraph.elements[].textRun.textStyle.fontSize {magnitude, unit}
  //paragraph.elements[].textRun.textStyle.foregroundColor.color.rgbColor {red, green, blue}
}

// creates and returns an authenticates client
// authentication via OAuth2
async function authenticate() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.CLIENT_ID,
    process.env.CLIENT_SECRET,
    "http://localhost:3000/oauth2callback"
  );

  const scopes = ['https://www.googleapis.com/auth/documents.readonly'];
  google.options({auth:oauth2Client});

  return new Promise((resolve, reject) => {
    const authorizeUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: scopes.join(' '),
    });
    const server = http
      .createServer(async (req, res) => {
        try {
          if (req.url.indexOf('/oauth2callback') > -1) {
            const qs = new url.URL(req.url, 'http://localhost:3000')
              .searchParams;
            res.end('Authentication successful! Please return to the console.');
            server.destroy();
            const {tokens} = await oauth2Client.getToken(qs.get('code'));
            oauth2Client.credentials = tokens; // eslint-disable-line require-atomic-updates
            resolve(oauth2Client);
          }
        } catch (e) {
          reject(e);
        }
      }) // end of createServer
      .listen(3000, () => {
        // open the browser to the authorize url
        exec(`start "" "${authorizeUrl}"`);
      });
    destroyer(server);
  });
} 

// returns the prefub html file
function loadPrefub()
{
  return getContents(`${process.env.PAGE_FOLDER}/Prefub.html`);
}

// fetches the metaData of a given tab
function metaData(_contents)
{
  const data = _contents.find(element => {return element.paragraph;});
  const mDate = new RegExp(".{5,}, (\\d{4})").exec(data.paragraph.elements[0].textRun.content)[0];
  const categoryId = data.paragraph.elements[0].textRun.content.replace(mDate, '');
  console.log(`date: ${mDate} ID: ${categoryId}`);
}

async function Main()
{
  authenticate()
  .then((client) => {
    fetchDocs(client).then(async docData => {
      const prefub = loadPrefub();
      for(doc of docData)
      {
        // if(doc.tabProperties.title === "aaa")
        // {metaData(doc.documentTab.body.content);}
        // else{continue;}

        if(doc.tabProperties.title === "--ignore")
        {continue;}

        if(doc.tabProperties.title != "Georgism & Implementation")
        {continue;}

        let result = JSON.stringify(doc, null, 2);
        setContents("./george.json", result);
        const html = await getHtml(doc.documentTab);
        const pageContent = prefub.replace("<!-- Article Here. -->", html.join("\n"));
        setContents(`${process.env.PAGE_FOLDER}/${doc.tabProperties.title}.html`, pageContent);        
      }
    });
  })
  .catch(console.error);
}

Main();