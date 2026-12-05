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

function getHtml(elements)
{
  const result = elements.filter((element) => {return element.paragraph}).map((element) => 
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
    else{return;}

    for(elem of element.paragraph.elements)
    {
        if(getStyles(elem.textRun.textStyle).length > 0)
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