// K-O.R em C# — centro = (x + largura/2)
using System;
class Program {
  static double medirEnquadramento(double a, double b) => a + b;
  static void Main() => Console.WriteLine($"K-O.R: {medirEnquadramento(2, 3)}");
}
