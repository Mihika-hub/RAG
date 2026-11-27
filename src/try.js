import { createClient } from '@supabase/supabase-js';
import {basename} from 'node:path';
import { readFile } from 'node:fs/promises';

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_PUBLISHABLE_KEY)

async function call(name,body)
{
const { data, error } = await supabase.functions.invoke(name, {
  body,
}
);

if(error)
{
    const details = error.context ? await error.context.text() : "";
    throw new Error(`${name} failed ${error.message} ${details}`);

}
return data;
}


const [command,arg] = process.argv.slice(2);

if(command=="embed")
{ 
  const {embedding} = await call("bright-api",{input:arg})
  console.log(`${embedding.length} numbers:[${embedding.slice(0,5).join(",")},...] `);
}


// try.js: add at the bottom
// a file → chunks saved in the database
if (command === 'ingest') {
  const result = await call('ingest', { title: basename(arg), content: await readFile(arg, 'utf8') })
  console.log(result)
}

// try.js: add at the bottom
// a question → an answer, plus the chunks it used
if (command === 'chat') {
  const { answer, sources } = await call('chat', { question: arg })
  console.log(answer)
  sources.forEach((s, i) => console.log(`[${i + 1}] ${s.title}`))
}