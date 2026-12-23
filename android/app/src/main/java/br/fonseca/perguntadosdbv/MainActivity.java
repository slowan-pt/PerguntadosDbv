package br.fonseca.perguntadosdbv;
import android.app.*;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.webkit.*;
import android.widget.*;
import android.view.*;
import java.io.*;
public class MainActivity extends Activity {
 static final String ROOT="https://perguntados-dbv-dsa.pages.dev/";
 WebView web;
 public void onCreate(Bundle b){
  super.onCreate(b);
  web=new WebView(this);
  setContentView(web);
  web.setOnApplyWindowInsetsListener((v,i)->{
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;});
  web.getSettings().setJavaScriptEnabled(true);
  web.getSettings().setDomStorageEnabled(true);
  web.getSettings().setAllowFileAccess(false);
  web.getSettings().setAllowContentAccess(false);
  web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){String u=r.getUrl().toString();if(u.startsWith(ROOT))return false;try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(u)));}catch(Exception ignored){}return true;}
   public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
    String p=r.getUrl().getPath();
    if(!r.getUrl().toString().startsWith(ROOT)||p.startsWith("/api/"))return null;
    if(p.equals("/"))p="/index.html";
    String type=p.endsWith(".html")?"text/html":p.endsWith(".js")?"application/javascript":p.endsWith(".svg")?"image/svg+xml":p.endsWith(".jpg")?"image/jpeg":p.endsWith(".png")?"image/png":"application/json";
    try{return new WebResourceResponse(type,type.startsWith("image")?null:"UTF-8",getAssets().open(p.substring(1)));}
    catch(IOException ex){return null;}
   }
  });
  web.loadUrl(ROOT);
 }
 public void onBackPressed(){if(web!=null&&web.canGoBack())web.goBack();else super.onBackPressed();}
}
