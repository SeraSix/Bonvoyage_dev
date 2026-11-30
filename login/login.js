import { auth } from '../src/cloud.js'
import { label } from '../public/i18n.js'
const form=document.querySelector('form')
const button=form.querySelector('[type=submit]')
const toggle=document.querySelector('#switch-mode')
const status=form.querySelector('[role=status]')
let registering=false
let verifyOtp
const verification=document.querySelector('#verification')
toggle.onclick=()=>{
  verifyOtp=undefined
  verification.hidden=true
  form.elements.code.disabled=true
  form.elements.code.value=''
  form.elements.email.readOnly=form.elements.password.readOnly=false
  registering=!registering
  label(document.querySelector('h1'),registering?'创建账号':'登录')
  label(button,registering?'注册':'登录')
  label(toggle,registering?'返回登录':'创建账号')
  label(status,'')
  form.elements.password.autocomplete=registering?'new-password':'current-password'
}
form.onsubmit=async event=>{
  event.preventDefault()
  button.disabled=toggle.disabled=true
  label(status,'')
  try {
    const credentials={email:form.elements.email.value.trim(),password:form.elements.password.value}
    const {data,error}=verifyOtp ? await verifyOtp({token:form.elements.code.value.trim()})
      : registering ? await auth.signUp(credentials) : await auth.signInWithPassword(credentials)
    if(error)throw error
    if(data.session)location.replace(import.meta.env.BASE_URL)
    else if(data.verifyOtp) {
      verifyOtp=data.verifyOtp
      verification.hidden=false
      form.elements.code.disabled=false
      form.elements.code.required=true
      form.elements.email.readOnly=form.elements.password.readOnly=true
      label(button,'验证邮箱')
      label(status,'请输入邮箱收到的验证码')
      form.elements.code.focus()
    } else throw Error('Missing session')
  } catch(error) {
    const errors={
      signup_disabled:'网站暂未开放注册，请联系管理员。',
      weak_password:'密码不符合要求，请使用更长、更复杂的密码。',
      email_not_confirmed:'请先通过确认邮件验证邮箱。',
      over_email_send_rate_limit:'确认邮件发送过于频繁，请稍后再试。',
      email_address_not_authorized:'此邮箱无法接收确认邮件，请联系管理员配置邮件服务。'
    }
    label(status,errors[error.code] || (registering?'注册失败，请检查邮箱、密码或联系管理员查看认证日志。':'登录失败，请检查邮箱、密码和网络'))
  } finally { button.disabled=toggle.disabled=false }
}
if((await auth.getSession()).data.session) location.replace(import.meta.env.BASE_URL)
