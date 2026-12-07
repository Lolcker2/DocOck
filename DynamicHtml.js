const {createElement} = require('./DynamicElements');
const {fetchImage} = require('./FileManagment');

function getStyles(obj)
{
    let propertyNames = [];

    for (const key in obj)
    {
        if (obj.hasOwnProperty(key) && obj[key] === true)
        {
            propertyNames.push(key);
        }
    }

    return propertyNames
}

function _parseField(field)
{
    return `${field.magnitude}${field.unit}`;
}

async function resolveObjectRefrence(reference)
{
    const uri = reference.inlineObjectProperties.embeddedObject.imageProperties.contentUri;
    const size = reference.inlineObjectProperties.embeddedObject.size;
    const image = await fetchImage(uri, reference.objectId);
    console.log(`background: url('${image}') center / cover no-repeat;width: ${_parseField(size.width)};height: ${_parseField(size.height)};`);
    return `background: url('${image}') center / cover no-repeat;width: ${_parseField(size.width)};height: ${_parseField(size.height)};`
}

async function getHtml(tab)
{
  const result = Promise.all(tab.body.content.filter((element) => {return element.paragraph}).map( async (element) => 
  {
    let wrapper;

    if(element.paragraph.paragraphStyle.namedStyleType && 
      element.paragraph.paragraphStyle.namedStyleType.includes('HEADING'))
    {
        wrapper = createElement(`h${parseInt(element.paragraph.paragraphStyle.namedStyleType.split('_')[1])+2}`);
    }
    else if(element.paragraph.elements.length > 0 && element.paragraph.elements[0].textRun) // this if is unnecceary
    {
        wrapper = createElement("p");
    }
    else if(element.paragraph.elements.length > 0 && element.paragraph.elements[0].inlineObjectElement) // this if is unnecceary
    {
        wrapper = createElement("div");
    }
    else{return;}

    for(elem of element.paragraph.elements)
    {
        if(elem.inlineObjectElement)
        {
            const style = await resolveObjectRefrence(tab.inlineObjects[elem.inlineObjectElement.inlineObjectId]);            wrapper.style = style; 
            console.log(`\n final style: ${wrapper.style}`);
        }
        
        else if(elem.textRun && getStyles(elem.textRun.textStyle).length > 0)
        {
            let span = createElement("span");
            span.appendChild(elem.textRun.content);
            span.className = getStyles(elem.textRun.textStyle).toString().replace(",", " ");
            wrapper.appendChild(span);
        }
        
        else
        {   
            wrapper.appendChild(elem.textRun.content);
        }
    }
    return wrapper.outerHTML();
  })); 
  return result;
}

module.exports = {getHtml};