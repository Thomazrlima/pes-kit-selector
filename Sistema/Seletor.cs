using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;
class Seletor {
 static int Main(string[] args){
  try{
   string dir=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Sistema");
   string python=Environment.GetEnvironmentVariable("PES_PYTHON") ?? "python.exe";
   var info=new ProcessStartInfo(python,"-B seletor.py") {
    WorkingDirectory=dir,UseShellExecute=false,CreateNoWindow=true
   };
   using(var proc=Process.Start(info)){proc.WaitForExit();return proc.ExitCode;}
  }catch(Exception e){MessageBox.Show(e.Message,"Seletor PES 2013");return 1;}
 }
}
