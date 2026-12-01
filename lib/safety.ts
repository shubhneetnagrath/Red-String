export function moderate(text:string,minLength=12):string|null {
 if(text.trim().length<minLength) return `Give your thought a little room—at least ${minLength} characters.`;
 if(text.length>5000) return 'Please keep this under 5,000 characters.';
 if(/\b(kill yourself|i will kill you|doxx|child porn)\b/i.test(text)) return 'This content cannot be shared. Threats, exploitation, and harassment are not allowed.';
 if(/\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|\b(?:\+?\d[\s().-]?){10,}\b/i.test(text)) return 'Please remove contact details. Keep anonymous letters anonymous.';
 return null;
}
