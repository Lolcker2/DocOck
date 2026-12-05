const {createElement} = require('./DynamicElements');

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

function resolveObjectRefrence(reference)
{
    const uri = reference.inlineObjectProperties.embeddedObject.imageProperties.contentUri;
    const size = reference.inlineObjectProperties.embeddedObject.size;

    return `background: url('${uri}') center / cover no-repeat;width: ${_parseField(size.width)};height: ${_parseField(size.height)};`
}

function getHtml(tab)
{
  const result = tab.body.content.filter((element) => {return element.paragraph}).map((element) => 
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

    console.log(JSON.stringify(wrapper, null, 2));
    for(elem of element.paragraph.elements)
    {
        if(elem.inlineObjectElement)
        {
            wrapper.style = resolveObjectRefrence(tab.inlineObjects[elem.inlineObjectElement.inlineObjectId]);            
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
  }); 
  return result;
}

module.exports = {getHtml};