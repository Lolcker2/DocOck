function _outerHTML(obj)
{
    if(!obj.children)
    {
        return obj;
    }
    const cln = ` class="${obj.className}"`;
    return `<${obj.tag}${obj.className?cln:''}> ${obj.children.map((e) => {return _outerHTML(e)+' ';}).join('')}</${obj.tag}>`
}

function _appendChild(obj, child)
{   
    obj.children.push(child);
}

function createElement(_tag)
{
    return {tag: _tag, className: null, children: [],
        outerHTML(){ return _outerHTML(this)}, appendChild(other){return _appendChild(this, other);}
    };
}


module.exports = {createElement}
