// creates the outerHtml (code form) or an element
// if it has children, get their outerHtml first
function _outerHTML(obj)
{
    if(!obj.children)
    {
        return obj;
    }
    const cln = ` class="${obj.className}"`;
    const stl = ` style=${JSON.stringify(obj.style, null, 0)}`;
    return `<${obj.tag}${obj.className?cln:''}${obj.style?stl:''}> ${obj.children.map((e) => {return _outerHTML(e)+' ';}).join('')}</${obj.tag}>`
}

function _appendChild(obj, child)
{   
    obj.children.push(child);
}

function createElement(_tag)
{
    return {tag: _tag, className: null, children: [], style: null,
        outerHTML(){ return _outerHTML(this)}, appendChild(other){return _appendChild(this, other);}
    };
}


module.exports = {createElement}
