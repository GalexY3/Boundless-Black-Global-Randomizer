internal static class ExportFiles
{
    public static void Complete(string temporaryRom, string outputRom, string? sourceSave)
    {
        string outputSave = Path.ChangeExtension(outputRom, ".sav");
        if (File.Exists(outputRom) || File.Exists(outputSave))
            throw new IOException("Ese nombre ya tiene una ROM o un guardado.");

        if (sourceSave is null)
        {
            File.Move(temporaryRom, outputRom);
            return;
        }

        string temporarySave = temporaryRom + ".sav";
        bool saveMoved = false;
        try
        {
            File.Copy(sourceSave, temporarySave, overwrite: false);
            File.Move(temporarySave, outputSave);
            saveMoved = true;
            File.Move(temporaryRom, outputRom);
        }
        catch
        {
            if (saveMoved) CleanTemporaryFile(outputSave);
            throw;
        }
        finally
        {
            CleanTemporaryFile(temporarySave);
        }
    }

    internal static void CleanTemporaryFile(string path)
    {
        try { File.Delete(path); }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }
}
