import { defineConfig } from 'vite'
import { readFile } from 'node:fs/promises'

const maps=['land.json','region-mask.png']
export default defineConfig({
  publicDir:false,
  server:{fs:{deny:['**/journals/**','.env','.env.*','*.{crt,pem}','**/.git/**']}},
  build:{rollupOptions:{input:['index.html','editor/index.html','journal/index.html','login/index.html']}},
  plugins:[{
    name:'public-map-assets',
    configureServer(server) {
      server.middlewares.use((req,res,next)=>{
        if(maps.some(file=>req.url==='/globe/'+file))req.url='/public'+req.url
        next()
      })
    },
    async generateBundle() {
      for(const file of maps)this.emitFile({
        type:'asset',fileName:'globe/'+file,source:await readFile(new URL('./public/globe/'+file,import.meta.url))
      })
    }
  }]
})
