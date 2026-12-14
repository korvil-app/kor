import java.net.*;
import java.util.concurrent.*;
public class ScannerRede {
  public static void main(String[] args) throws Exception {
    String base = args.length > 0 ? args[0] : "192.168.1.";
    int[] portas = {34567, 554, 8899, 80};
    ExecutorService pool = Executors.newFixedThreadPool(128);
    for (int i = 1; i < 255; i++) for (int porta : portas) {
      String ip = base + i;
      pool.submit(() -> {
        try (Socket s = new Socket()) {
          s.connect(new InetSocketAddress(ip, porta), 350);
          System.out.println(ip + ":" + porta);
        } catch (Exception ignored) {}
      });
    }
    pool.shutdown(); pool.awaitTermination(30, TimeUnit.SECONDS);
  }
}
